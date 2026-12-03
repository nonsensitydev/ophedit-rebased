import crypto from 'crypto'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createEverything } from '@utils/create'
import { Status, Tag } from '@utils/type'
import { NextResponse, type NextRequest } from 'next/server'

import { supabaseAdmin } from '@/libs/supabase/admin'
import { isTestingModeEnabled } from '@/libs/testingMode'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
}

type TestRole = 'reviewer' | 'student'

const TEST_ACCOUNTS: Record<
  TestRole,
  { email: string; name: string; picture: string; tucmc: boolean }
> = {
  reviewer: {
    email: 'testtucmc@student.triamudom.ac.th',
    name: 'TUCMC Reviewer (Test)',
    picture: 'https://placehold.co/150x150',
    tucmc: true,
  },
  student: {
    email: 'teststudent@student.triamudom.ac.th',
    name: 'Info Input Student (Test)',
    picture: 'https://placehold.co/150x150',
    tucmc: false,
  },
}

function getTestPassword(email: string) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || 'testing-mode-fallback'
  return crypto.createHmac('sha256', secret).update(email).digest('hex')
}

async function ensureEntitiesSeeded() {
  const { count, error } = await supabaseAdmin
    .from('programs')
    .select('key', { count: 'exact', head: true })

  if (error) {
    throw new Error(
      `Supabase tables not ready (${error.message}). Run supabase/schema.sql in Supabase Studio SQL Editor first.`,
    )
  }

  if (!count || count === 0) {
    await createEverything()
  }
}

async function ensureStudentEntityClaimed(userId: string, email: string) {
  const { data: userRow } = await supabaseAdmin
    .from('users')
    .select('tag, key')
    .eq('id', userId)
    .maybeSingle()

  if (userRow?.tag && userRow?.key) {
    // Verify the claimed row still exists
    const { data: existing } = await supabaseAdmin
      .from(userRow.tag)
      .select('key, status')
      .eq('key', userRow.key)
      .maybeSingle()
    if (existing) {
      return { tag: userRow.tag, key: userRow.key, status: existing.status }
    }
  }

  // Pick sci-math if unclaimed, otherwise first unclaimed program
  let targetKey: string | null = null
  const { data: sciMath } = await supabaseAdmin
    .from('programs')
    .select('key, email')
    .eq('key', 'sci-math')
    .maybeSingle()

  if (sciMath && (sciMath.email === '' || sciMath.email === email)) {
    targetKey = sciMath.key
  } else {
    const { data: anyFree } = await supabaseAdmin
      .from('programs')
      .select('key')
      .eq('email', '')
      .limit(1)
      .maybeSingle()
    targetKey = anyFree?.key ?? null
  }

  if (!targetKey) {
    return null
  }

  const { data: claimed, error: claimErr } = await supabaseAdmin
    .from('programs')
    .update({
      email,
      status: Status.PENDING,
      updated_by: email,
      program_id: userId,
    })
    .eq('key', targetKey)
    .select('key, status')
    .single()

  if (claimErr) throw claimErr

  const { error: userUpdateErr } = await supabaseAdmin
    .from('users')
    .update({
      tag: Tag.PROGRAM,
      key: targetKey,
    })
    .eq('id', userId)

  if (userUpdateErr) throw userUpdateErr

  return { tag: Tag.PROGRAM, key: targetKey, status: claimed?.status ?? Status.PENDING }
}

export async function GET() {
  return NextResponse.json({ enabled: isTestingModeEnabled() }, { headers: NO_CACHE_HEADERS })
}

export async function POST(request: NextRequest) {
  if (!isTestingModeEnabled()) {
    return NextResponse.json(
      { enabled: false, message: 'Testing mode is disabled' },
      { status: 403, headers: NO_CACHE_HEADERS },
    )
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { enabled: true, ok: false, message: 'Missing NEXT_PUBLIC_SUPABASE_URL or ANON_KEY' },
      { status: 500, headers: NO_CACHE_HEADERS },
    )
  }

  try {
    let role: TestRole = 'reviewer'
    try {
      const body = (await request.json()) as { role?: string }
      if (body?.role === 'student' || body?.role === 'reviewer') {
        role = body.role
      }
    } catch {
      // default to reviewer if no JSON body was sent
    }

    // Buffer all cookies written by @supabase/ssr so we explicitly attach them to NextResponse
    const cookiesToApply: { name: string; value: string; options: CookieOptions }[] = []
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach((cookie) => cookiesToApply.push(cookie))
        },
      },
    })

    const account = TEST_ACCOUNTS[role]
    const password = getTestPassword(account.email)

    // 1. Try signing in first (fast path if test user already exists)
    let signInResult = await supabase.auth.signInWithPassword({
      email: account.email,
      password,
    })

    // 2. If sign-in failed, create or reset the test user in Supabase Auth
    if (signInResult.error || !signInResult.data.user) {
      const { error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: account.email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: account.name,
          avatar_url: account.picture,
        },
      })

      if (createError) {
        const { data: listData, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        })
        if (listErr) throw listErr
        const existingAuthUser = listData?.users?.find((u) => u.email === account.email)

        if (existingAuthUser) {
          const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(
            existingAuthUser.id,
            {
              password,
              email_confirm: true,
            },
          )
          if (updateErr) throw updateErr
        } else {
          throw createError
        }
      }

      signInResult = await supabase.auth.signInWithPassword({
        email: account.email,
        password,
      })

      if (signInResult.error || !signInResult.data.user) {
        throw signInResult.error || new Error('Failed to sign in test user')
      }
    }

    const authUser = signInResult.data.user

    // 3. Make sure tables exist & entities are seeded
    await ensureEntitiesSeeded()

    // 4. Sync public.users ensuring id === authUser.id (required for RLS auth.uid() = id)
    const { data: byId } = await supabaseAdmin
      .from('users')
      .select('id, tag, key')
      .eq('id', authUser.id)
      .maybeSingle()

    if (byId) {
      const { error: updateProfileErr } = await supabaseAdmin
        .from('users')
        .update({
          email: account.email,
          name: account.name,
          picture: account.picture,
          tucmc: account.tucmc,
        })
        .eq('id', authUser.id)
      if (updateProfileErr) throw updateProfileErr
    } else {
      // Remove any stale row with the same email but different id
      await supabaseAdmin.from('users').delete().eq('email', account.email)

      const { error: insertProfileErr } = await supabaseAdmin.from('users').insert({
        id: authUser.id,
        email: account.email,
        name: account.name,
        picture: account.picture,
        tag: '',
        key: '',
        tucmc: account.tucmc,
      })
      if (insertProfileErr) throw insertProfileErr
    }

    // 5. Decide landing route for each test role
    let redirectTo = '/account'
    if (role === 'reviewer') {
      redirectTo = '/account/dashboard'
    } else {
      const claimed = await ensureStudentEntityClaimed(authUser.id, account.email)
      if (claimed) {
        redirectTo =
          claimed.status === Status.APPROVED
            ? `/preview/${claimed.tag}`
            : `/editingform/${claimed.tag}`
      } else {
        redirectTo = '/account/forms'
      }
    }

    const response = NextResponse.json(
      {
        enabled: true,
        ok: true,
        role,
        tucmc: account.tucmc,
        redirectTo,
      },
      { headers: NO_CACHE_HEADERS },
    )

    cookiesToApply.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options)
    })

    return response
  } catch (err: any) {
    console.error('Testing mode login error:', err)
    return NextResponse.json(
      { enabled: true, ok: false, message: err?.message || 'Testing login failed' },
      { status: 500, headers: NO_CACHE_HEADERS },
    )
  }
}
