import React from 'react'
import { Toaster } from 'react-hot-toast'

import GoogleOAuthButton from '@/components/GoogleOAuthButton'
import { isTestingModeEnabled } from '@/libs/testingMode'

export const dynamic = 'force-dynamic'

const page = async () => {
  const testingMode = isTestingModeEnabled()

  return (
    <main className="relative flex min-h-screen w-screen items-center justify-center overflow-hidden bg-[#472116] sm:justify-end">
      <Toaster />

      {/* 2027 Open Your Eyes Library & Revolving Door SVG Artwork (Mobile vs Desktop) */}
      <img
        src="/assets/2027/mobile-register-bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top sm:hidden"
      />
      <img
        src="/assets/2027/register-bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full select-none object-cover object-center sm:block"
      />

      {/* Subtle warm vignette on mobile so foreground text stays super legible */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B1007]/80 via-[#2B1007]/35 to-transparent sm:bg-none" />

      {/* Right-aligned Registration Hero matching 2027 Figma */}
      <div className="relative z-20 flex w-full max-w-xl flex-col items-center px-6 py-12 text-center sm:mr-10 sm:items-end sm:text-right md:mr-16 lg:mr-24 xl:mr-32">
        <p className="text-2xl font-bold tracking-wide text-[#FFE5B7] drop-shadow-md sm:text-3xl md:text-4xl">
          ลงทะเบียน
        </p>

        <h1 className="mt-1 bg-gradient-to-b from-[#FFEFCE] via-[#F6D59A] to-[#E5B874] bg-clip-text text-6xl font-extrabold tracking-tight text-transparent drop-shadow-lg sm:text-7xl md:text-8xl">
          REGISTER
        </h1>

        <div className="mt-6 flex flex-col items-center space-y-2 sm:items-end">
          <GoogleOAuthButton testingMode={testingMode} />
          {testingMode && (
            <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-[#FFE5B7] backdrop-blur-sm">
              Testing Mode Active
            </span>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center space-x-3 text-[#FFE5B7] drop-shadow sm:justify-end">
          <p className="text-2xl font-extrabold sm:text-3xl">กช.</p>
          <div className="h-7 w-[2px] rounded-full bg-[#FFE5B7]/80" />
          <div className="flex flex-col text-left text-xs font-semibold leading-snug sm:text-sm">
            <p>งานกิจกรรมพัฒนาผู้เรียน</p>
            <p>โรงเรียนเตรียมอุดมศึกษา</p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default page
