import crypto from 'crypto'
import { NextResponse } from 'next/server'

import { supabaseAdmin } from '@/libs/supabase/admin'
import { createSupabaseServerClient } from '@/libs/supabase/server'

export const dynamic = 'force-dynamic'

type TestRole = 'reviewer' | 'student'

const TEST_ACCOUNTS: Record<
  TestRole,
  { email: string; name: string; picture: string; tucmc: boolean }
> = {
  reviewer: {
    email: 'test-tucmc@student.triamudom.ac.th',
    name: 'TUCMC Reviewer (Test)',
    picture: 'https://placehold.co/150x150',
    tucmc: true,
  },
  student: {
    email: 'test-student@student.triamudom.ac.th',
    name: 'Info Input Student (Test)',
    picture: 'https://placehold.co/150x150',
    tucmc: false,
  },
}

function isTestingModeEnabled() {
  for (const [key, value] of Object.entries(process.env)) {
    const normalizedKey = key.toLowerCase()
    if (normalizedKey === 'testing_mode' || normalizedKey === 'next_public_testing_mode') {
      const normalizedVal = (value ?? '').trim().toLowerCase()
      if (normalizedVal === 'true' || normalizedVal === '1') {
        return true
      }
    }
  }
  return false
}

function getTestPassword(email: string) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || 'testing-mode-fallback'
  return crypto.createHmac('sha256', secret).update(email).digest('hex')
}

export async function GET() {
  return NextResponse.json({ enabled: isTestingModeEnabled() })
}

export async function POST(request: Request) {
  if (!isTestingModeEnabled()) {
    return NextResponse.json({ enabled: false, message: 'Testing mode is disabled' }, { status: 403 })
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

    const account = TEST_ACCOUNTS[role]
    const supabase = createSupabaseServerClient()
    const password = getTestPassword(account.email)

    // 1. Try signing in first (fast path if test user already exists)
    let signInResult = await supabase.auth.signInWithPassword({
      email: account.email,
      password,
    })

    // 2. If sign-in failed, create or update the test user in Supabase Auth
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
        const { data: listData } = await supabaseAdmin.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        })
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

    // 3. Ensure profile exists in public.users with the chosen role (without wiping tag/key)
    const { data: existingProfile } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('id', authUser.id)
      .maybeSingle()

    if (existingProfile) {
      const { error: updateProfileErr } = await supabaseAdmin
        .from('users')
        .update({ tucmc: account.tucmc })
        .eq('id', authUser.id)
      if (updateProfileErr) throw updateProfileErr
    } else {
      const { error: insertProfileErr } = await supabaseAdmin.from('users').upsert(
        {
          id: authUser.id,
          email: account.email,
          name: account.name,
          picture: account.picture,
          tag: '',
          key: '',
          tucmc: account.tucmc,
        },
        { onConflict: 'email' },
      )
      if (insertProfileErr) throw insertProfileErr
    }

    return NextResponse.json({
      enabled: true,
      ok: true,
      role,
      tucmc: account.tucmc,
      redirectTo: '/account',
    })
  } catch (err: any) {
    console.error('Testing mode login error:', err)
    return NextResponse.json(
      { enabled: true, ok: false, message: err?.message || 'Testing login failed' },
      { status: 500 },
    )
  }
}
