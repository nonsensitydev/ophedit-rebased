import { NextResponse } from 'next/server'

import { createSupabaseServerClient } from '@/libs/supabase/server'
import { supabaseAdmin } from '@/libs/supabase/admin'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/account'

  if (!code) {
    return NextResponse.redirect(`${origin}/?error=missing_code`)
  }

  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.user) {
    console.error('Supabase OAuth callback error:', error)
    return NextResponse.redirect(`${origin}/?error=auth_failed`)
  }

  const authUser = data.user
  const email = authUser.email ?? ''
  const name =
    (authUser.user_metadata?.full_name as string | undefined) ||
    (authUser.user_metadata?.name as string | undefined) ||
    email
  const picture =
    (authUser.user_metadata?.avatar_url as string | undefined) ||
    (authUser.user_metadata?.picture as string | undefined) ||
    ''

  // Ensure profile row exists in public.users (in case auth trigger was not installed)
  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('id', authUser.id)
    .maybeSingle()

  if (!existing) {
    const { error: upsertError } = await supabaseAdmin.from('users').upsert(
      {
        id: authUser.id,
        email,
        name,
        picture,
        tag: '',
        key: '',
        tucmc: false,
      },
      { onConflict: 'email' },
    )
    if (upsertError) {
      console.error('Failed to ensure user profile row:', upsertError)
    }
  }

  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
  const baseUrl = (
    process.env.NEXT_PUBLIC_URL ||
    (forwardedHost ? `${forwardedProto}://${forwardedHost}` : origin)
  ).replace(/\/+$/, '')

  return NextResponse.redirect(`${baseUrl}${next}`)
}
