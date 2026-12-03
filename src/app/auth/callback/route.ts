import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

import { supabaseAdmin } from '@/libs/supabase/admin'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/account'

  if (!code) {
    return NextResponse.redirect(`${origin}/?error=missing_code`)
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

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

  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('id', authUser.id)
    .maybeSingle()

  if (!existing) {
    await supabaseAdmin.from('users').delete().eq('email', email)
    const { error: insertError } = await supabaseAdmin.from('users').insert({
      id: authUser.id,
      email,
      name,
      picture,
      tag: '',
      key: '',
      tucmc: false,
    })
    if (insertError) {
      console.error('Failed to ensure user profile row:', insertError)
    }
  }

  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
  const baseUrl = (
    process.env.NEXT_PUBLIC_URL ||
    (forwardedHost ? `${forwardedProto}://${forwardedHost}` : origin)
  ).replace(/\/+$/, '')

  const response = NextResponse.redirect(`${baseUrl}${next}`)
  cookiesToApply.forEach(({ name: cookieName, value, options }) => {
    response.cookies.set(cookieName, value, options)
  })
  return response
}
