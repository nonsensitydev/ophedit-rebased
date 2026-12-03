import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.')
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        )
      },
    },
  })

  const pathname = request.nextUrl.pathname

  if (pathname === '/error') {
    const secretLink = process.env.NEXT_PUBLIC_SECRET_LINK || '/'
    return NextResponse.redirect(new URL(secretLink, request.url))
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (pathname === '/') {
      if (user) {
        return NextResponse.redirect(new URL('/account', request.url))
      }
      return supabaseResponse
    }

    if (
      pathname.startsWith('/account') ||
      pathname.startsWith('/editingform') ||
      pathname.startsWith('/preview')
    ) {
      if (!user) {
        return NextResponse.redirect(new URL('/', request.url))
      }

      if (pathname === '/account/forms' || pathname === '/account/dashboard') {
        const { data: profile } = await supabase
          .from('users')
          .select('tag, key, tucmc')
          .eq('id', user.id)
          .maybeSingle()

        if (pathname === '/account/forms') {
          if (profile && (profile.tag !== '' || profile.key !== '')) {
            return NextResponse.redirect(new URL('/account', request.url))
          }
        }

        if (pathname === '/account/dashboard') {
          if (!profile?.tucmc) {
            return NextResponse.redirect(new URL('/error/403', request.url))
          }
        }
      }
    }

    return supabaseResponse
  } catch (error) {
    console.error('Error in middleware processing:', error)
    return supabaseResponse
  }
}

export const config = {
  matcher: ['/((?!api|auth|_next/static|_next/image|favicon.ico|animations).*)'],
}
