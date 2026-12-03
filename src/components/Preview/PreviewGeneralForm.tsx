'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'
import { Status } from '@utils/type'

import {
  useFormStore,
  useReviewStore1,
  useReviewStore2,
  useReviewStore3,
} from '@/store/formStore'
import BackArrow from '@/vectors/edit-page/BackArrow'
import GalleryIcon from '@/vectors/edit-page/GalleryIcon'
import UserIcon from '@/vectors/edit-page/UserIcon'
import DoubleQuoteDown from '@/vectors/preview/DoubleQuoteDown'
import DoubleQuoteUp from '@/vectors/preview/DoubleQuoteUp'
import Profile from '@/vectors/preview/Profile'

type ReviewItem = {
  count?: number | string
  profile?: string | null
  nick?: string | null
  gen?: string | null
  contact?: string | null
  content?: string | null
}

function useObjectUrl(file: File | null | undefined) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!file) {
      setUrl(null)
      return
    }
    const objUrl = URL.createObjectURL(file)
    setUrl(objUrl)
    return () => URL.revokeObjectURL(objUrl)
  }, [file])
  return url
}

function PreviewPhoto({ src, caption }: { src?: string | null; caption?: string | null }) {
  const cleanSrc = typeof src === 'string' && src.trim().length > 0 ? src : null
  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#D9D9D9] shadow-md sm:h-56 md:h-64 lg:h-72">
        {cleanSrc ? (
          <img
            src={cleanSrc}
            alt={caption || 'ภาพบรรยากาศ'}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-[#472116]/40">
            <GalleryIcon className="h-10 w-10" />
            <span className="text-xs">ยังไม่ได้อัปโหลดรูปภาพ</span>
          </div>
        )}
      </div>
      {caption && (
        <p className="mt-2.5 max-w-full break-words text-center text-xs font-medium text-[#75311D] [overflow-wrap:anywhere] sm:text-sm">
          {caption}
        </p>
      )}
    </div>
  )
}

function ReviewAvatar({ src }: { src?: string | null }) {
  const cleanSrc = typeof src === 'string' && src.trim().length > 0 ? src : null
  return (
    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-[#D9D9D9] shadow sm:h-24 sm:w-24 md:h-32 md:w-32">
      {cleanSrc ? (
        <img src={cleanSrc} alt="reviewer avatar" className="h-full w-full object-cover" />
      ) : (
        <UserIcon className="h-8 w-8 text-[#472116]/50 md:h-10 md:w-10" />
      )}
    </div>
  )
}

const PreviewGeneralForm: React.FC<{
  editFormData: any
  review1?: ReviewItem
  review2?: ReviewItem
  review3?: ReviewItem
  reviews?: number
}> = ({ editFormData, review1, review2, review3, reviews = 0 }) => {
  const formData = useFormStore((state) => state.formData)
  const reviewData1 = useReviewStore1((state) => state.reviewData)
  const reviewData2 = useReviewStore2((state) => state.reviewData)
  const reviewData3 = useReviewStore3((state) => state.reviewData)

  const img1Blob = useObjectUrl(formData.captureimg1File)
  const img2Blob = useObjectUrl(formData.captureimg2File)
  const img3Blob = useObjectUrl(formData.captureimg3File)
  const logoBlob = useObjectUrl(formData.logoFile)
  const rev1Blob = useObjectUrl(reviewData1.profileFile)
  const rev2Blob = useObjectUrl(reviewData2.profileFile)
  const rev3Blob = useObjectUrl(reviewData3.profileFile)

  const mergedImg1 = img1Blob || formData.captureimg1 || editFormData?.captureimg1 || ''
  const mergedImg2 = img2Blob || formData.captureimg2 || editFormData?.captureimg2 || ''
  const mergedImg3 = img3Blob || formData.captureimg3 || editFormData?.captureimg3 || ''
  const mergedLogo = logoBlob || formData.logo || editFormData?.logo || ''

  const mergedDesc1 = formData.descimg1 || editFormData?.descimg1 || ''
  const mergedDesc2 = formData.descimg2 || editFormData?.descimg2 || ''
  const mergedDesc3 = formData.descimg3 || editFormData?.descimg3 || ''

  const mergedText1 = formData.text1 || editFormData?.text1 || ''
  const mergedText2 = formData.text2 || editFormData?.text2 || ''
  const mergedText3 = formData.text3 || editFormData?.text3 || ''

  const mergedMembers = formData.members || editFormData?.members || '0'
  const mergedIg = formData.ig || editFormData?.ig || '-'
  const mergedFb = formData.fb || editFormData?.fb || '-'
  const mergedOthers = formData.others || editFormData?.others || '-'

  const mergedReviews = useMemo(() => {
    const raw = [
      {
        profile: rev1Blob || reviewData1.profile || review1?.profile || '',
        nick: reviewData1.nick || review1?.nick || '',
        gen: reviewData1.gen || review1?.gen || '',
        contact: reviewData1.contact || review1?.contact || '',
        content: reviewData1.content || review1?.content || '',
      },
      {
        profile: rev2Blob || reviewData2.profile || review2?.profile || '',
        nick: reviewData2.nick || review2?.nick || '',
        gen: reviewData2.gen || review2?.gen || '',
        contact: reviewData2.contact || review2?.contact || '',
        content: reviewData2.content || review2?.content || '',
      },
      {
        profile: rev3Blob || reviewData3.profile || review3?.profile || '',
        nick: reviewData3.nick || review3?.nick || '',
        gen: reviewData3.gen || review3?.gen || '',
        contact: reviewData3.contact || review3?.contact || '',
        content: reviewData3.content || review3?.content || '',
      },
    ]

    return raw.filter((item, idx) => {
      const hasAnyContent = Boolean(
        item.nick || item.gen || item.contact || item.content || item.profile,
      )
      return idx < reviews || hasAnyContent
    })
  }, [
    reviews,
    rev1Blob,
    rev2Blob,
    rev3Blob,
    review1,
    review2,
    review3,
    reviewData1,
    reviewData2,
    reviewData3,
  ])

  const backHref =
    editFormData?.status === Status.APPROVED
      ? '/account'
      : `/editingform/${editFormData?.tag || ''}`

  const tagThai = editFormData?.tagThai || ''

  return (
    <section className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#FFF0D3] via-[#FCE4C6] to-[#F6C8AE] text-[#472116]">
      {/* Side Curtains behind top arch */}
      <img
        src="/assets/2027/preview-curtains.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-0 w-full select-none opacity-85"
      />

      {/* Top Carved Mahogany Arch in normal document flow so content ALWAYS begins cleanly below it */}
      <div className="relative z-10 w-full">
        <img
          src="/assets/2027/preview-top.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none block w-full select-none"
        />
      </div>

      {/* Side Decorative Art (kept cleanly in outer margins on wide screens so nothing overlaps text) */}
      <img
        src="/assets/2027/preview-open-book-left.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[420px] z-10 hidden w-36 select-none xl:block 2xl:w-48"
      />
      <img
        src="/assets/2027/preview-lamp.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[1350px] z-10 hidden w-32 select-none xl:block 2xl:w-44"
      />
      <img
        src="/assets/2027/preview-open-book-right.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-[1950px] z-10 hidden w-36 select-none xl:block 2xl:w-48"
      />
      <img
        src="/assets/2027/preview-quill.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[380px] left-0 z-10 hidden w-32 select-none xl:block 2xl:w-44"
      />

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto max-w-3xl px-6 pb-16 pt-4 sm:px-10 sm:pt-6">
        {/* Top Bar */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href={backHref}
            className="flex items-center space-x-2 text-[#75311D] transition-all hover:scale-105"
          >
            <BackArrow className="h-6 w-6 text-[#75311D] sm:h-7 sm:w-7" />
            <span className="text-sm font-semibold sm:text-lg">ย้อนกลับ</span>
          </Link>
          <span className="rounded-full border border-[#75311D]/40 bg-[#FFF0D3]/90 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#75311D] sm:text-sm">
            preview page
          </span>
        </div>

        {/* Hero Section */}
        <header className="flex flex-col items-center text-center">
          {mergedLogo && (
            <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border-2 border-[#A4481E]/30 bg-white shadow-md sm:h-24 sm:w-24">
              <img src={mergedLogo} alt="club logo" className="h-full w-full object-cover" />
            </div>
          )}

          <h1 className="max-w-full break-words bg-gradient-to-b from-[#A4481E] via-[#75311D] to-[#472116] bg-clip-text text-2xl font-extrabold leading-snug text-transparent sm:text-4xl md:text-5xl">
            {editFormData?.thainame}
          </h1>

          {tagThai && (
            <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-[#8C4525] sm:text-lg">
              {tagThai}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            <div className="flex items-center space-x-3">
              <Profile className="h-10 w-10 text-[#75311D] sm:h-14 sm:w-14" />
              <div className="flex flex-col items-start">
                <span className="text-xs font-bold text-[#8C4525] sm:text-base">สมาชิก</span>
                <span className="text-2xl font-extrabold leading-none text-[#75311D] sm:text-4xl">
                  {mergedMembers}
                </span>
              </div>
            </div>

            <div className="hidden h-14 w-[2px] rounded-full bg-[#75311D]/60 sm:block" />

            <div className="flex max-w-xs flex-col space-y-0.5 break-words text-left text-xs font-medium text-[#75311D] [overflow-wrap:anywhere] sm:text-base">
              <p>IG : {mergedIg}</p>
              <p>FB : {mergedFb}</p>
              <p>อื่น ๆ : {mergedOthers}</p>
            </div>
          </div>

          <img
            src="/assets/2027/preview-divider.svg"
            alt=""
            aria-hidden="true"
            className="my-8 w-64 max-w-full sm:w-96"
          />
        </header>

        {/* Section 1 */}
        <article className="mb-14 space-y-6">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="flex flex-col items-center text-center sm:col-span-5 sm:items-start sm:text-left">
              {tagThai === 'ชมรม' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">ชมรมนี้</p>
                  <p className="text-3xl sm:text-4xl md:text-5xl">ทำอะไร</p>
                </div>
              ) : tagThai === 'องค์กร' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">องค์กรนี้</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">ทำอะไร</p>
                </div>
              ) : (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-2xl sm:text-3xl md:text-4xl">การรับสมัคร</p>
                  <p className="text-3xl sm:text-4xl md:text-5xl">และ</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">การสอบเข้า</p>
                </div>
              )}
              <img
                src="/assets/2027/preview-books.svg"
                alt=""
                aria-hidden="true"
                className="mt-4 hidden w-28 select-none sm:block md:w-36"
              />
            </div>
            <div className="sm:col-span-7">
              <PreviewPhoto src={mergedImg1} caption={mergedDesc1} />
            </div>
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html:
                mergedText1 ||
                '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
            }}
            className="preview-content h-auto w-full overflow-hidden break-words rounded-3xl bg-gradient-to-b from-[#F4BCA0]/85 to-[#E89B7C]/85 p-6 font-BaiJamjuree text-sm leading-relaxed text-[#472116] shadow-sm [overflow-wrap:anywhere] sm:p-8 sm:text-base"
          />
        </article>

        {/* Section 2 */}
        <article className="mb-14 space-y-6">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="order-2 sm:order-1 sm:col-span-7">
              <PreviewPhoto src={mergedImg2} caption={mergedDesc2} />
            </div>
            <div className="order-1 flex flex-col items-center text-center sm:order-2 sm:col-span-5 sm:items-end sm:text-right">
              {tagThai === 'ชมรม' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">ประโยชน์</p>
                  <p className="text-xl sm:text-2xl md:text-3xl">ที่ได้รับ</p>
                  <p className="text-lg sm:text-xl md:text-2xl">จากการเข้าชมรม</p>
                </div>
              ) : tagThai === 'องค์กร' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">ตำแหน่ง</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">/หน้าที่</p>
                </div>
              ) : (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">วิชา /</p>
                  <p className="text-xl sm:text-2xl md:text-3xl">หลักสูตรเพิ่มเติม</p>
                  <p className="text-xl sm:text-2xl md:text-3xl">ที่เรียน</p>
                </div>
              )}
              <img
                src="/assets/2027/preview-books.svg"
                alt=""
                aria-hidden="true"
                className="mt-4 hidden w-28 select-none sm:block md:w-36"
              />
            </div>
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html:
                mergedText2 ||
                '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
            }}
            className="preview-content h-auto w-full overflow-hidden break-words rounded-3xl bg-gradient-to-b from-[#F4BCA0]/85 to-[#E89B7C]/85 p-6 font-BaiJamjuree text-sm leading-relaxed text-[#472116] shadow-sm [overflow-wrap:anywhere] sm:p-8 sm:text-base"
          />
        </article>

        {/* Section 3 */}
        <article className="mb-16 space-y-6">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="flex flex-col items-center text-center sm:col-span-5 sm:items-start sm:text-left">
              {tagThai === 'ชมรม' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">ผลงาน</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">ของชมรม</p>
                </div>
              ) : tagThai === 'องค์กร' ? (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-3xl sm:text-4xl md:text-5xl">ผลงาน</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">ขององค์กร</p>
                </div>
              ) : (
                <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                  <p className="text-2xl sm:text-3xl md:text-4xl">ความน่าสนใจ</p>
                  <p className="text-3xl sm:text-4xl md:text-5xl">ของ</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl">สายการเรียน</p>
                </div>
              )}
              <img
                src="/assets/2027/preview-books.svg"
                alt=""
                aria-hidden="true"
                className="mt-4 hidden w-28 select-none sm:block md:w-36"
              />
            </div>
            <div className="sm:col-span-7">
              <PreviewPhoto src={mergedImg3} caption={mergedDesc3} />
            </div>
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html:
                mergedText3 ||
                '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
            }}
            className="preview-content h-auto w-full overflow-hidden break-words rounded-3xl bg-gradient-to-b from-[#F4BCA0]/85 to-[#E89B7C]/85 p-6 font-BaiJamjuree text-sm leading-relaxed text-[#472116] shadow-sm [overflow-wrap:anywhere] sm:p-8 sm:text-base"
          />
        </article>

        {/* Reviews Section */}
        <section className="mb-10">
          <div className="mb-10 flex items-center justify-center space-x-4">
            <div className="h-[3px] w-14 rounded-full bg-[#75311D] sm:w-28 md:w-36" />
            <h2 className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text text-center text-2xl font-extrabold text-transparent sm:text-4xl md:text-5xl">
              รีวิวจากรุ่นพี่
            </h2>
            <div className="h-[3px] w-14 rounded-full bg-[#75311D] sm:w-28 md:w-36" />
          </div>

          {mergedReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#75311D]/20 bg-[#FFF7EB]/70 p-8 text-center text-sm text-[#75311D]/80">
              ยังไม่มีรีวิวจากรุ่นพี่
            </div>
          ) : (
            <div className="flex flex-col space-y-8">
              {mergedReviews.map((review, index) => {
                const isReversed = index % 2 === 1
                return (
                  <div
                    key={index}
                    className={`flex flex-col items-center gap-5 sm:flex-row sm:items-start ${
                      isReversed ? 'sm:flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex flex-col items-center ${
                        isReversed ? 'sm:items-end sm:text-right' : 'sm:items-start sm:text-left'
                      } shrink-0`}
                    >
                      <ReviewAvatar src={review.profile} />
                      <div className="mt-2.5 max-w-[160px] break-words text-[#75311D] [overflow-wrap:anywhere]">
                        <p className="text-base font-bold sm:text-xl">{review.nick || 'ชื่อ'}</p>
                        <p className="text-xs sm:text-sm">เตรียมอุดม {review.gen || '-'}</p>
                        <p className="text-xs opacity-80 sm:text-sm">{review.contact || '-'}</p>
                      </div>
                    </div>

                    <div className="relative min-w-0 w-full flex-1 overflow-hidden rounded-2xl bg-gradient-to-br from-[#6B2D16] via-[#883D22] to-[#A44E2D] p-6 text-[#FFF3DF] shadow-lg sm:p-8">
                      <div className="absolute left-3 top-3 opacity-80 sm:left-5 sm:top-5">
                        <DoubleQuoteUp className="h-3.5 w-3.5 text-[#FFE5B7] sm:h-4 sm:w-4" />
                      </div>
                      <div
                        dangerouslySetInnerHTML={{
                          __html:
                            review.content || '<p class="opacity-70">ยังไม่ได้กรอกข้อความรีวิว</p>',
                        }}
                        className="preview-content h-auto w-full break-words px-2 py-2 font-BaiJamjuree text-sm leading-relaxed text-[#FFF3DF] [overflow-wrap:anywhere] sm:text-base"
                      />
                      <div className="absolute bottom-3 right-3 opacity-80 sm:bottom-5 sm:right-5">
                        <DoubleQuoteDown className="h-3.5 w-3.5 text-[#FFE5B7] sm:h-4 sm:w-4" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* 2027 Cozy Bookshelf & Sofa Footer SVG */}
      <div className="relative z-10 mt-8 w-full">
        <img
          src="/assets/2027/preview-footer.svg"
          alt=""
          aria-hidden="true"
          className="block w-full select-none object-cover"
        />
      </div>
    </section>
  )
}

export default PreviewGeneralForm
