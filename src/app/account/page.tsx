import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { Status } from '@utils/type'
import { FaPen } from 'react-icons/fa'

import apiFunction from '@/components/api'
import LogoutButton from '@/components/LogoutButton'

export const dynamic = 'force-dynamic'

const StatusMessage = ({ status }: { status: Status }) => {
  const statusInfo =
    {
      [Status.APPROVED]: { color: '#19C57C', text: 'ผ่านการตรวจสอบ' },
      [Status.REJECTED]: { color: '#E80808', text: 'ไม่ผ่านการตรวจสอบ' },
      [Status.PENDING]: { color: '#FCB52B', text: 'อยู่ระหว่างการตรวจสอบ' },
    }[status] || null

  return statusInfo ? (
    <div className="mt-2 flex items-center justify-center space-x-2 sm:mt-0">
      <span className="text-sm font-medium text-[#783211] sm:text-lg md:text-xl">สถานะ :</span>
      <div
        className="h-3.5 w-3.5 rounded-full sm:h-4 sm:w-4 md:h-5 md:w-5"
        style={{ backgroundColor: statusInfo.color }}
      />
      <p
        className="text-sm font-semibold sm:text-lg md:text-xl"
        style={{ color: statusInfo.color }}
      >
        {statusInfo.text}
      </p>
    </div>
  ) : (
    <p className="mt-2 text-sm text-[#9B6B53] sm:mt-0 sm:text-base">ยังไม่ได้ส่งแบบฟอร์ม</p>
  )
}

const AccountPage = async () => {
  const userResponse = await apiFunction('GET', '/user', {})
  if (userResponse.status === 401 || !userResponse.data) redirect('/')

  const { tag, name, key, picture, TUCMC } = userResponse.data

  let userFormData: { thainame?: string; name?: string; members?: number; status?: Status } = {}

  if (tag && key) {
    const userFormResponse = await apiFunction('GET', `/${tag}/${key}/`, {})
    userFormData = userFormResponse?.data?.data || {}
  }

  const { thainame, name: engName, members, status } = userFormData
  const submittedInit = !!tag

  return (
    <section className="flex min-h-screen flex-col items-center justify-center space-y-3 bg-white px-6 text-[#472116] sm:space-y-4">
      <p className="text-sm font-semibold text-[#783211] sm:text-lg">
        {submittedInit ? 'ข้อมูลหน่วยงาน' : 'ยินดีต้อนรับ'}
      </p>

      <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#CA8A46]/40 shadow-sm sm:h-20 sm:w-20">
        <Image
          src={picture || 'https://placehold.co/150x150'}
          alt="profile"
          width={150}
          height={150}
          className="h-full w-full object-cover"
        />
      </div>

      <h1 className="bg-gradient-to-r from-[#CA8A46] via-[#A4481E] to-[#75311D] bg-clip-text text-center text-2xl font-extrabold leading-relaxed text-transparent sm:text-4xl md:text-5xl">
        {submittedInit ? thainame : name}
      </h1>

      {submittedInit && engName && (
        <p className="-mt-2 text-sm font-medium uppercase tracking-wide text-[#9B6B53] sm:text-xl">
          {engName}
        </p>
      )}

      {submittedInit && (
        <p className="text-sm font-medium text-[#9B6B53] sm:text-lg">สมาชิก {members || 0} คน</p>
      )}

      <img
        src="/assets/2027/preview-divider.svg"
        alt=""
        aria-hidden="true"
        className="my-1 w-64 max-w-[80vw] opacity-90 sm:w-80"
      />

      <Link
        href={
          TUCMC
            ? '/account/dashboard'
            : status === Status.APPROVED
              ? `/preview/${tag}`
              : submittedInit
                ? `/editingform/${tag}`
                : '/account/forms'
        }
      >
        <div className="flex items-center justify-center space-x-2 rounded-full bg-gradient-to-r from-[#CA8A46] via-[#A4481E] to-[#75311D] bg-size-200 bg-pos-0 px-10 py-2.5 font-semibold text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:bg-pos-100 sm:px-20 sm:py-3 sm:text-lg">
          <p>
            {TUCMC
              ? 'ตรวจสอบข้อมูลหน่วยงาน'
              : status === Status.APPROVED
                ? 'ดูตัวอย่าง'
                : submittedInit
                  ? 'แก้ไข'
                  : 'เลือกหน่วยงานที่รับผิดชอบ'}
          </p>
          <FaPen className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </div>
      </Link>

      {submittedInit && status !== undefined && <StatusMessage status={status} />}

      {!TUCMC && (
        <div className="pt-4 text-center">
          <p className="text-base font-bold text-[#783211] sm:text-xl">แก้ไขข้อมูลหน่วยงาน</p>
          <p className="text-xs text-[#9B6B53] sm:text-sm">ข้อมูลจะแสดงผลในหน้าเว็บไซต์</p>
        </div>
      )}

      <div className="pt-2">
        <LogoutButton />
      </div>
    </section>
  )
}

export default AccountPage
