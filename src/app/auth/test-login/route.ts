import crypto from 'crypto'
import { NextResponse } from 'next/server'

import { supabaseAdmin } from '@/libs/supabase/admin'
import { createSupabaseServerClient } from '@/libs/supabase/server'

const TEST_EMAIL = 'test-tucmc@student.triamudom.ac.th'
const TEST_NAME = 'TUCMC Test Admin'
const TEST_PICTURE = 'https://placehold.co/150x150'

function isTestingModeEnabled() {
  return (
    process.env.TESTING_MODE?.toLowerCase() === 'true' ||
    process.env.NEXT_PUBLIC_TESTING_MODE?.toLowerCase() === 'true'
  )
}

function getTestPassword() {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || 'testing-mode-fallback'
  return crypto.createHmac('sha256', secret).update(TEST_EMAIL).digest('hex')
}

export async function POST() {
  if (!isTestingModeEnabled()) {
    return NextResponse.json({ enabled: false, message: 'Testing mode is disabled' }, { status: 403 })
  }

  try {
    const supabase = createSupabaseServerClient()
    const password = getTestPassword()

    // 1. Try signing in first (fast path if test user already exists)
    let signInResult = await supabase.auth.signInWithPassword({
      email: TEST_EMAIL,
      password,
    })

    // 2. If sign-in failed, create or update the test user in Supabase Auth
    if (signInResult.error || !signInResult.data.user) {
      const { error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: TEST_EMAIL,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: TEST_NAME,
          avatar_url: TEST_PICTURE,
        },
      })

      if (createError) {
        // User may already exist with a different password or unconfirmed email
        const { data: listData } = await supabaseAdmin.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        })
        const existingAuthUser = listData?.users?.find((u) => u.email === TEST_EMAIL)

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
        email: TEST_EMAIL,
        password,
      })

      if (signInResult.error || !signInResult.data.user) {
        throw signInResult.error || new Error('Failed to sign in test user')
      }
    }

    const authUser = signInResult.data.user

    // 3. Ensure profile exists in public.users with tucmc = true (without wiping tag/key)
    const { data: existingProfile } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('id', authUser.id)
      .maybeSingle()

    if (existingProfile) {
      const { error: updateProfileErr } = await supabaseAdmin
        .from('users')
        .update({ tucmc: true })
        .eq('id', authUser.id)
      if (updateProfileErr) throw updateProfileErr
    } else {
      const { error: insertProfileErr } = await supabaseAdmin.from('users').upsert(
        {
          id: authUser.id,
          email: TEST_EMAIL,
          name: TEST_NAME,
          picture: TEST_PICTURE,
          tag: '',
          key: '',
          tucmc: true,
        },
        { onConflict: 'email' },
      )
      if (insertProfileErr) throw insertProfileErr
    }

    return NextResponse.json({
      enabled: true,
      ok: true,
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
