'use client'

import { useRouter } from 'next/navigation'
import React from 'react'

import { createSupabaseBrowserClient } from '@/libs/supabase/client'

const LogoutButton: React.FC<{ disabled?: boolean }> = ({ disabled }) => {
  const router = useRouter()

  const handleLogoutClick = async () => {
    if (disabled) return
    try {
      const supabase = createSupabaseBrowserClient()
      await supabase.auth.signOut()
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <button
      type="button"
      onClick={() => handleLogoutClick()}
      disabled={disabled}
      className={`relative text-sm text-neutral-500 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-0 before:bg-neutral-500 before:transition-all before:duration-300 hover:before:w-full ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      Log out
    </button>
  )
}

export default LogoutButton
