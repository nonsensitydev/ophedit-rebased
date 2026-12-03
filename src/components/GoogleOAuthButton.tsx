'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'react-hot-toast'

import { createSupabaseBrowserClient } from '@/libs/supabase/client'
import Google from '@/vectors/landing/Google'

type TestRole = 'reviewer' | 'student'

interface GoogleOAuthButtonProps {
  testingMode?: boolean
}

const GoogleOAuthButton: React.FC<GoogleOAuthButtonProps> = ({ testingMode = false }) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showRolePrompt, setShowRolePrompt] = useState(false)

  const handleTestRoleSelect = async (role: TestRole) => {
    setLoading(true)
    try {
      const res = await fetch('/auth/test-login', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        redirectTo?: string
        message?: string
      }

      if (!res.ok) {
        throw new Error(data.message || 'Testing mode login failed')
      }

      setShowRolePrompt(false)
      toast.success(role === 'reviewer' ? 'tucmc=true' : 'tucmc=false')
      router.push(data.redirectTo || '/account')
      router.refresh()
    } catch (err: any) {
      console.error('Testing mode login error:', err)
      toast.error(err?.message || 'ไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแล')
      setLoading(false)
    }
  }

  const handleLoginClick = async () => {
    if (testingMode || process.env.NEXT_PUBLIC_TESTING_MODE === 'true') {
      setShowRolePrompt(true)
      return
    }

    setLoading(true)

    try {
      const checkRes = await fetch(`/auth/test-login?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
      })
      if (checkRes.ok) {
        const checkData = (await checkRes.json()) as { enabled?: boolean }
        if (checkData.enabled) {
          setLoading(false)
          setShowRolePrompt(true)
          return
        }
      }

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

  const modal =
    showRolePrompt && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => !loading && setShowRolePrompt(false)}
          >
            <div
              className="flex w-full max-w-xs flex-col space-y-3 rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                disabled={loading}
                onClick={() => handleTestRoleSelect('reviewer')}
                className="w-full rounded-xl bg-custom-gradient px-4 py-3 text-center text-base font-bold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                tucmc=true
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleTestRoleSelect('student')}
                className="w-full rounded-xl border-2 border-heroMiddle bg-white px-4 py-3 text-center text-base font-bold text-greenText transition-all hover:bg-greenishCream/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                tucmc=false
              </button>
            </div>
          </div>,
          document.body,
        )
      : null

  return (
    <>
      <button
        onClick={handleLoginClick}
        disabled={loading}
        className={`to-72% relative z-20 flex items-center justify-center space-x-3 rounded-full bg-gradient-to-b from-white to-white px-3 py-3 shadow-xl hover:opacity-75 sm:px-5 md:px-14 md:py-5 md:text-xl ${
          loading ? 'cursor-not-allowed opacity-50' : ''
        }`}
      >
        <Google className="h-4 w-4 md:h-6 md:w-6" />
        <p className="text-sm text-greenText opacity-85">
          {loading ? 'Loading...' : testingMode ? 'Log in (Testing Mode)' : 'Log in with Google'}
        </p>
      </button>

      {modal}
    </>
  )
}

export default GoogleOAuthButton
