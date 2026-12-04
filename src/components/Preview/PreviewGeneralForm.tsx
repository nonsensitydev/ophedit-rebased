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
      <div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#D9D9D9] shadow-md sm:h-64 md:h-72 lg:h-80">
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
    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-[#D9D9D9] shadow sm:h-28 sm:w-28 md:h-36 md:w-36">
      {cleanSrc ? (
        <img src={cleanSrc} alt="reviewer avatar" className="h-full w-full object-cover" />
      ) : (
        <UserIcon className="h-9 w-9 text-[#472116]/50 md:h-12 md:w-12" />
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
  const contentCol = 'relative z-20 mx-auto w-[88%] sm:w-[74%] lg:w-[56%] max-w-[1060px]'

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#FFF0D3] text-[#472116]">
      {/* Organic Sweeping Peach/Cream Wave across the entire background */}
      <img
        src="/assets/2027/preview-wave.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-fill"
      />

      {/* Side Striped Curtains framing top section */}
      <img
        src="/assets/2027/preview-curtains.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[1] w-full select-none"
      />

      {/* Top Carved Mahogany Arch in normal document flow so hero ALWAYS sits cleanly below it */}
      <div className="relative z-10 w-full">
        <img
          src="/assets/2027/preview-top.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none block w-full select-none"
        />
      </div>

      {/* HERO BAND (with top-left & top-right floating books on the curtains) */}
      <div className="relative w-full pb-12 pt-4 sm:pt-6">
        <img
          src="/assets/2027/preview-open-book-left.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[2vw] top-8 z-10 hidden w-[18vw] max-w-[320px] select-none lg:block"
        />
        <img
          src="/assets/2027/preview-open-book-top-right.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-4 z-10 hidden w-[21vw] max-w-[380px] select-none lg:block"
        />

        <div className={contentCol}>
          {/* Top Bar */}
          <div className="mb-8 flex items-center justify-between">
            <Link
              href={backHref}
              className="flex items-center space-x-2 text-[#75311D] transition-all hover:scale-105"
            >
              <BackArrow className="h-6 w-6 text-[#75311D] sm:h-7 sm:w-7" />
              <span className="text-sm font-semibold sm:text-lg">ย้อนกลับ</span>
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#75311D] sm:text-base">
              PREVIEW PAGE
            </span>
          </div>

          {/* Title & Metadata */}
          <header className="flex flex-col items-center text-center">
            {mergedLogo && (
              <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border-2 border-[#A4481E]/30 bg-white shadow-md sm:h-24 sm:w-24">
                <img src={mergedLogo} alt="club logo" className="h-full w-full object-cover" />
              </div>
            )}

            <h1 className="max-w-full break-words bg-gradient-to-b from-[#A4481E] via-[#75311D] to-[#472116] bg-clip-text text-3xl font-extrabold leading-snug text-transparent sm:text-5xl md:text-6xl">
              {editFormData?.thainame}
            </h1>

            {tagThai && (
              <p className="mt-1.5 text-base font-bold uppercase tracking-wider text-[#8C4525] sm:text-2xl">
                {tagThai}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
              <div className="flex items-center space-x-3">
                <Profile className="h-12 w-12 text-[#75311D] sm:h-16 sm:w-16" />
                <div className="flex flex-col items-start">
                  <span className="text-sm font-bold text-[#8C4525] sm:text-lg">สมาชิก</span>
                  <span className="text-3xl font-extrabold leading-none text-[#75311D] sm:text-5xl">
                    {mergedMembers}
                  </span>
                </div>
              </div>

              <div className="hidden h-16 w-[2px] rounded-full bg-[#75311D]/60 sm:block" />

              <div className="flex max-w-xs flex-col space-y-0.5 break-words text-left text-sm font-medium text-[#75311D] [overflow-wrap:anywhere] sm:text-lg">
                <p>IG : {mergedIg}</p>
                <p>FB : {mergedFb}</p>
                <p>อื่น ๆ : {mergedOthers}</p>
              </div>
            </div>

            <img
              src="/assets/2027/preview-divider.svg"
              alt=""
              aria-hidden="true"
              className="mt-10 w-72 max-w-full sm:w-[460px]"
            />
          </header>
        </div>
      </div>

      {/* SECTION 1 BAND */}
      <div className="relative w-full py-10 sm:py-14">
        <div className={contentCol}>
          <article className="space-y-8">
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="flex flex-col items-center text-center sm:col-span-4 sm:items-start sm:text-left">
                {tagThai === 'ชมรม' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ชมรมนี้</p>
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ทำอะไร</p>
                  </div>
                ) : tagThai === 'องค์กร' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">องค์กรนี้</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">ทำอะไร</p>
                  </div>
                ) : (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-3xl sm:text-4xl lg:text-5xl">การรับสมัคร</p>
                    <p className="text-4xl sm:text-5xl lg:text-6xl">และ</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">การสอบเข้า</p>
                  </div>
                )}
                <img
                  src="/assets/2027/preview-books.svg"
                  alt=""
                  aria-hidden="true"
                  className="mt-5 hidden w-36 select-none sm:block lg:w-44"
                />
              </div>
              <div className="sm:col-span-8">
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
        </div>
      </div>

      {/* SECTION 2 BAND (Hanging Red Lamp on Left + Vintage Gramophone & Music Notes on Right) */}
      <div className="relative w-full py-10 sm:py-14">
        <img
          src="/assets/2027/preview-sparkle-outline.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[9vw] top-2 z-10 hidden w-8 select-none lg:block"
        />
        <img
          src="/assets/2027/preview-lamp.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-12 z-10 hidden w-[17vw] max-w-[310px] select-none lg:block"
        />
        <img
          src="/assets/2027/preview-gramophone.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 -top-10 z-10 hidden w-[18vw] max-w-[330px] select-none lg:block"
        />

        <div className={contentCol}>
          <article className="space-y-8">
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="order-2 sm:order-1 sm:col-span-8">
                <PreviewPhoto src={mergedImg2} caption={mergedDesc2} />
              </div>
              <div className="order-1 flex flex-col items-center text-center sm:order-2 sm:col-span-4 sm:items-end sm:text-right">
                {tagThai === 'ชมรม' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ประโยชน์</p>
                    <p className="text-2xl sm:text-3xl lg:text-4xl">ที่ได้รับ</p>
                    <p className="text-xl sm:text-2xl lg:text-3xl">จากการเข้าชมรม</p>
                  </div>
                ) : tagThai === 'องค์กร' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ตำแหน่ง</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">/หน้าที่</p>
                  </div>
                ) : (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">วิชา /</p>
                    <p className="text-2xl sm:text-3xl lg:text-4xl">หลักสูตรเพิ่มเติม</p>
                    <p className="text-2xl sm:text-3xl lg:text-4xl">ที่เรียน</p>
                  </div>
                )}
                <img
                  src="/assets/2027/preview-books.svg"
                  alt=""
                  aria-hidden="true"
                  className="mt-5 hidden w-36 select-none sm:block lg:w-44"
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
        </div>
      </div>

      {/* SECTION 3 BAND (Brown Star Left + Open Book & Sparkles Right) */}
      <div className="relative w-full py-10 sm:py-14">
        <img
          src="/assets/2027/preview-sparkle-outline.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[10vw] top-4 z-10 hidden w-8 select-none lg:block"
        />
        <img
          src="/assets/2027/preview-star-brown.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[10vw] bottom-24 z-10 hidden w-16 select-none lg:block"
        />
        <img
          src="/assets/2027/preview-open-book-right.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-4 z-10 hidden w-[19vw] max-w-[350px] select-none lg:block"
        />
        <img
          src="/assets/2027/preview-sparkle-right.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-[8vw] bottom-10 z-10 hidden w-24 select-none lg:block"
        />

        <div className={contentCol}>
          <article className="space-y-8">
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="flex flex-col items-center text-center sm:col-span-4 sm:items-start sm:text-left">
                {tagThai === 'ชมรม' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ผลงาน</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">ของชมรม</p>
                  </div>
                ) : tagThai === 'องค์กร' ? (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ผลงาน</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">ขององค์กร</p>
                  </div>
                ) : (
                  <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text font-extrabold leading-tight text-transparent">
                    <p className="text-3xl sm:text-4xl lg:text-5xl">ความน่าสนใจ</p>
                    <p className="text-4xl sm:text-5xl lg:text-6xl">ของ</p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl">สายการเรียน</p>
                  </div>
                )}
                <img
                  src="/assets/2027/preview-books.svg"
                  alt=""
                  aria-hidden="true"
                  className="mt-5 hidden w-36 select-none sm:block lg:w-44"
                />
              </div>
              <div className="sm:col-span-8">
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
        </div>
      </div>

      {/* REVIEWS BAND (Feather Quill + Sparkles Left, Brown Star Right) */}
      <div className="relative w-full pb-16 pt-8 sm:pb-24 sm:pt-12">
        <img
          src="/assets/2027/preview-quill.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-16 z-10 hidden w-[17vw] max-w-[310px] select-none lg:block"
        />
        <img
          src="/assets/2027/preview-star-brown.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 right-[5vw] z-10 hidden w-16 select-none lg:block"
        />

        <div className={contentCol}>
          <div className="mb-12 flex items-center justify-center space-x-5">
            <div className="h-[3px] flex-1 max-w-[200px] rounded-full bg-[#75311D]" />
            <h2 className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text text-center text-3xl font-extrabold text-transparent sm:text-5xl">
              รีวิวจากรุ่นพี่
            </h2>
            <div className="h-[3px] flex-1 max-w-[200px] rounded-full bg-[#75311D]" />
          </div>

          {mergedReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#75311D]/20 bg-[#FFF7EB]/70 p-8 text-center text-sm text-[#75311D]/80">
              ยังไม่มีรีวิวจากรุ่นพี่
            </div>
          ) : (
            <div className="flex flex-col space-y-10">
              {mergedReviews.map((review, index) => {
                const isReversed = index % 2 === 1
                return (
                  <div
                    key={index}
                    className={`flex flex-col items-center gap-6 sm:flex-row sm:items-start ${
                      isReversed ? 'sm:flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex flex-col items-center ${
                        isReversed ? 'sm:items-end sm:text-right' : 'sm:items-start sm:text-left'
                      } shrink-0`}
                    >
                      <ReviewAvatar src={review.profile} />
                      <div className="mt-3 max-w-[170px] break-words text-[#75311D] [overflow-wrap:anywhere]">
                        <p className="text-lg font-bold sm:text-2xl">{review.nick || 'ชื่อ'}</p>
                        <p className="text-xs sm:text-base">เตรียมอุดม {review.gen || '-'}</p>
                        <p className="text-xs opacity-80 sm:text-base">{review.contact || '-'}</p>
                      </div>
                    </div>

                    <div className="relative min-w-0 w-full flex-1 overflow-hidden rounded-2xl bg-gradient-to-br from-[#6B2D16] via-[#883D22] to-[#A44E2D] p-6 text-[#FFF3DF] shadow-lg sm:p-9">
                      <div className="absolute left-3 top-3 opacity-80 sm:left-5 sm:top-5">
                        <DoubleQuoteUp className="h-4 w-4 text-[#FFE5B7] sm:h-5 sm:w-5" />
                      </div>
                      <div
                        dangerouslySetInnerHTML={{
                          __html:
                            review.content || '<p class="opacity-70">ยังไม่ได้กรอกข้อความรีวิว</p>',
                        }}
                        className="preview-content h-auto w-full break-words px-3 py-2 font-BaiJamjuree text-sm leading-relaxed text-[#FFF3DF] [overflow-wrap:anywhere] sm:text-base"
                      />
                      <div className="absolute bottom-3 right-3 opacity-80 sm:bottom-5 sm:right-5">
                        <DoubleQuoteDown className="h-4 w-4 text-[#FFE5B7] sm:h-5 sm:w-5" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2027 Cozy Bookshelf & Sofa Footer SVG */}
      <div className="relative z-10 mt-auto w-full">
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
