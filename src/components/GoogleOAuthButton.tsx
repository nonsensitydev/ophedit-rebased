'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'react-hot-toast'

import { createSupabaseBrowserClient } from '@/libs/supabase/client'
import Google from '@/vectors/landing/Google'

const GoogleOAuthButton = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLoginClick = async () => {
    setLoading(true)

    try {
      // Check if server-side TESTING_MODE=true is enabled
      const testRes = await fetch('/auth/test-login', { method: 'POST' })
      if (testRes.ok) {
        const data = (await testRes.json()) as { redirectTo?: string }
        toast.success('เข้าสู่ระบบสำเร็จ (Testing Mode)')
        router.push(data.redirectTo || '/account')
        router.refresh()
        return
      }

      if (testRes.status !== 403) {
        const errBody = await testRes.json().catch(() => ({}))
        throw new Error(errBody?.message || 'Testing mode login failed')
      }

      // Normal Google OAuth flow when TESTING_MODE is disabled
      const supabase = createSupabaseBrowserClient()
      const redirectTo = `${window.location.origin}/auth/callback`

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
        },
      })

      if (error) {
        throw error
      }
    } catch (err) {
      console.error('Google OAuth error:', err)
      toast.error('ไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแล')
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleLoginClick}
      disabled={loading}
      className={`to-72% relative z-20 flex items-center justify-center space-x-3 rounded-full bg-gradient-to-b from-white to-white px-3 py-3 shadow-xl hover:opacity-75 sm:px-5 md:px-14 md:py-5 md:text-xl ${
        loading ? 'cursor-not-allowed opacity-50' : ''
      }`}
    >
      <Google className="h-4 w-4 md:h-6 md:w-6" />
      <p className="text-sm text-greenText opacity-85">
        {loading ? 'Loading...' : 'Log in with Google'}
      </p>
    </button>
  )
}

export default GoogleOAuthButton
