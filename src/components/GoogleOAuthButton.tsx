'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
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
      toast.success(
        role === 'reviewer'
          ? 'เข้าสู่ระบบเป็น Reviewer (TUCMC) สำเร็จ!'
          : 'เข้าสู่ระบบเป็น Info Input (Student) สำเร็จ!',
      )
      router.push(data.redirectTo || '/account')
      router.refresh()
    } catch (err: any) {
      console.error('Testing mode login error:', err)
      toast.error(err?.message || 'ไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแล')
      setLoading(false)
    }
  }

  const handleLoginClick = async () => {
    // If server already told us TESTING_MODE is active, open the role selector immediately
    if (testingMode || process.env.NEXT_PUBLIC_TESTING_MODE === 'true') {
      setShowRolePrompt(true)
      return
    }

    setLoading(true)

    try {
      // Double-check live runtime env on the server with cache-buster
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

      {showRolePrompt && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !loading && setShowRolePrompt(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-heroMiddle">
              Testing Mode
            </p>
            <h2 className="mt-1 text-xl font-bold text-formText">Select Test Role</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Choose which role to sign in as without Google OAuth:
            </p>

            <div className="mt-5 flex flex-col space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleTestRoleSelect('reviewer')}
                className="flex flex-col rounded-xl bg-custom-gradient px-4 py-3 text-left text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-base font-bold">Reviewer (TUCMC = true)</span>
                <span className="text-xs text-white/85">
                  Review, approve/reject, and manage all submissions in /account/dashboard
                </span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleTestRoleSelect('student')}
                className="flex flex-col rounded-xl border-2 border-heroMiddle bg-white px-4 py-3 text-left text-greenText transition-all hover:bg-greenishCream/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-base font-bold">Info Input (TUCMC = false)</span>
                <span className="text-xs text-neutral-600">
                  Claim a club/org/program, edit info, preview, and submit for review
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => setShowRolePrompt(false)}
              className="mt-4 w-full rounded-lg py-2 text-center text-sm text-neutral-500 hover:bg-neutral-100 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default GoogleOAuthButton
