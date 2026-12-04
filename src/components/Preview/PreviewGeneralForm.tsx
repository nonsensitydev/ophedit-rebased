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
      <div className="flex aspect-[668/388] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#D9D9D9] shadow-md">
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
        <p className="mt-2.5 max-w-full break-words text-center text-xs font-medium text-[#75311D] [overflow-wrap:anywhere] sm:text-sm lg:text-base">
          {caption}
        </p>
      )}
    </div>
  )
}

function ReviewAvatar({ src }: { src?: string | null }) {
  const cleanSrc = typeof src === 'string' && src.trim().length > 0 ? src : null
  return (
    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-[#D9D9D9] shadow sm:h-24 sm:w-24 lg:h-40 lg:w-40 lg:rounded-[20px]">
      {cleanSrc ? (
        <img src={cleanSrc} alt="reviewer avatar" className="h-full w-full object-cover" />
      ) : (
        <UserIcon className="h-7 w-7 text-[#472116]/50 sm:h-9 sm:w-9 lg:h-12 lg:w-12" />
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
  const contentCol = 'relative z-20 mx-auto w-[78%] sm:w-[74%] lg:w-[54%] max-w-[1040px]'

  const section1MobileTitle =
    tagThai === 'ชมรม'
      ? 'ชมรมนี้ทำอะไร'
      : tagThai === 'องค์กร'
        ? 'องค์กรนี้ทำอะไร'
        : 'การรับสมัครและการสอบเข้า'

  const section2MobileTitle =
    tagThai === 'ชมรม'
      ? 'ประโยชน์ที่ได้รับจากการเข้าชมรม'
      : tagThai === 'องค์กร'
        ? 'ตำแหน่ง / หน้าที่'
        : 'วิชา / หลักสูตรเพิ่มเติมที่เรียน'

  const section3MobileTitle =
    tagThai === 'ชมรม'
      ? 'ผลงานของชมรม'
      : tagThai === 'องค์กร'
        ? 'ผลงานขององค์กร'
        : 'ความน่าสนใจของสายการเรียน'

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#FFF0D3] text-[#472116]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1920px] flex-col">
        {/* Organic Sweeping Peach/Cream Wave (Mobile vs Desktop) */}
        <img
          src="/assets/2027/mobile-wave.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-auto min-h-full w-full select-none object-cover object-top lg:hidden"
        />
        <img
          src="/assets/2027/preview-wave.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-auto min-h-full w-full select-none object-cover object-top lg:block"
        />

        {/* Unified Top Frame + Top Floating Books locked to Figma exact canvas ratios (Mobile vs Desktop) */}
        <div className="pointer-events-none absolute left-0 top-0 z-[5] w-full select-none lg:hidden">
          <img
            src="/assets/2027/mobile-top-frame.svg"
            alt=""
            aria-hidden="true"
            className="block w-full"
          />
          <img
            src="/assets/2027/mobile-open-book-left.svg"
            alt=""
            aria-hidden="true"
            className="absolute left-0 top-[39.9%] z-10 w-[24.1%]"
          />
          <img
            src="/assets/2027/mobile-open-book-top-right.svg"
            alt=""
            aria-hidden="true"
            className="absolute right-0 top-[35.5%] z-10 w-[28%]"
          />
        </div>

        <div className="pointer-events-none absolute left-0 top-0 z-[5] hidden w-full select-none lg:block">
          <img
            src="/assets/2027/preview-top-frame.svg"
            alt=""
            aria-hidden="true"
            className="block w-full"
          />
          <img
            src="/assets/2027/preview-open-book-left.svg"
            alt=""
            aria-hidden="true"
            className="absolute left-[3.65%] top-[39.3%] z-10 w-[20.4%]"
          />
          <img
            src="/assets/2027/preview-open-book-top-right.svg"
            alt=""
            aria-hidden="true"
            className="absolute right-0 top-[33.4%] z-10 w-[23.96%]"
          />
        </div>

        {/* HERO BAND (positioned to align with Figma valance & curtains on both Mobile & Desktop) */}
        <div className="relative w-full pb-8 pt-[28%] sm:pb-10 lg:pb-[2.2vw] lg:pt-[24.5%]">
          <div className={contentCol}>
            {/* Top Bar */}
            <div className="mb-4 flex items-center justify-between sm:mb-6 lg:mb-5">
              <Link
                href={backHref}
                className="flex items-center space-x-1.5 text-[#75311D] transition-all hover:scale-105 sm:space-x-2.5"
              >
                <BackArrow className="h-5 w-5 text-[#75311D] sm:h-7 sm:w-7 lg:h-[clamp(28px,2.4vw,46px)] lg:w-[clamp(28px,2.4vw,46px)]" />
                <span className="text-xs font-medium leading-normal sm:text-base lg:text-[clamp(18px,1.4vw,26px)] lg:leading-normal">
                  ย้อนกลับ
                </span>
              </Link>
              <span className="text-xs font-medium uppercase leading-normal tracking-wider text-[#75311D] sm:text-base lg:text-[clamp(18px,1.4vw,26px)] lg:leading-normal">
                PREVIEW PAGE
              </span>
            </div>

            {/* Title & Metadata */}
            <header className="flex flex-col items-center text-center">
              {mergedLogo && (
                <div className="mb-3 h-16 w-16 overflow-hidden rounded-full border-2 border-[#A4481E]/30 bg-white shadow-md sm:mb-4 sm:h-24 sm:w-24">
                  <img src={mergedLogo} alt="club logo" className="h-full w-full object-cover" />
                </div>
              )}

              <h1 className="max-w-full break-words bg-gradient-to-b from-[#A4481E] via-[#75311D] to-[#472116] bg-clip-text py-2 text-2xl font-extrabold leading-[1.45] text-transparent sm:text-4xl sm:leading-[1.45] lg:py-3 lg:text-[clamp(36px,3.5vw,66px)] lg:leading-[1.45]">
                {editFormData?.thainame}
              </h1>

              {tagThai && (
                <p className="mt-1 text-sm font-bold uppercase leading-[1.45] tracking-wider text-[#8C4525] sm:text-xl sm:leading-[1.45] lg:mt-2 lg:text-[clamp(20px,1.7vw,32px)] lg:leading-[1.45]">
                  {tagThai}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:mt-7 sm:gap-9 lg:mt-8 lg:gap-10">
                <div className="flex items-center space-x-2.5 sm:space-x-4">
                  <Profile className="h-10 w-10 text-[#75311D] sm:h-14 sm:w-14 lg:h-[clamp(56px,4.3vw,82px)] lg:w-[clamp(56px,4.3vw,82px)]" />
                  <div className="flex flex-col items-start">
                    <span className="text-xs font-bold leading-snug text-[#8C4525] sm:text-lg lg:text-[clamp(18px,1.4vw,26px)] lg:leading-snug">
                      สมาชิก
                    </span>
                    <span className="text-2xl font-extrabold leading-none text-[#75311D] sm:text-4xl lg:text-[clamp(36px,3vw,56px)] lg:leading-none">
                      {mergedMembers}
                    </span>
                  </div>
                </div>

                <div className="h-12 w-[2px] rounded-full bg-[#75311D]/70 sm:h-16 lg:h-[clamp(64px,4.6vw,88px)]" />

                <div className="flex max-w-[200px] flex-col space-y-1 break-words text-left text-xs font-medium leading-[1.5] text-[#75311D] [overflow-wrap:anywhere] sm:max-w-xs sm:text-base sm:leading-[1.5] lg:max-w-sm lg:text-[clamp(15px,1.2vw,23px)] lg:leading-[1.5]">
                  <p>IG : {mergedIg}</p>
                  <p>FB : {mergedFb}</p>
                  <p>อื่น ๆ : {mergedOthers}</p>
                </div>
              </div>

              <img
                src="/assets/2027/preview-divider.svg"
                alt=""
                aria-hidden="true"
                className="mt-6 w-56 max-w-full sm:mt-9 sm:w-[440px] lg:mt-9 lg:w-[70%] lg:max-w-[730px]"
              />
            </header>
          </div>
        </div>

        {/* SECTION 1 BAND */}
        <div className="relative w-full py-6 sm:py-10 lg:py-[2.6vw]">
          <div className={contentCol}>
            <article className="space-y-5 sm:space-y-8">
              {/* Mobile single-line centered heading */}
              <h2 className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-1.5 text-center text-2xl font-extrabold leading-normal text-transparent sm:text-3xl lg:hidden">
                {section1MobileTitle}
              </h2>

              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="hidden flex-col items-start text-left lg:col-span-5 lg:flex">
                  {tagThai === 'ชมรม' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">ชมรมนี้</p>
                      <p className="text-[clamp(32px,3.1vw,60px)]">ทำอะไร</p>
                    </div>
                  ) : tagThai === 'องค์กร' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">องค์กรนี้</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">ทำอะไร</p>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(28px,2.5vw,48px)]">การรับสมัคร</p>
                      <p className="text-[clamp(32px,3.1vw,60px)]">และ</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">การสอบเข้า</p>
                    </div>
                  )}
                  <img
                    src="/assets/2027/preview-books.svg"
                    alt=""
                    aria-hidden="true"
                    className="mt-4 w-44 select-none xl:w-56"
                  />
                </div>
                <div className="lg:col-span-7">
                  <PreviewPhoto src={mergedImg1} caption={mergedDesc1} />
                </div>
              </div>
            </article>
          </div>

          {/* Section 1 Coral Text Box with Mobile left star cluster anchored above it */}
          <div className="relative mt-5 w-full sm:mt-8">
            <img
              src="/assets/2027/mobile-cluster-sec1-left.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 left-0 z-10 w-[10.85%] max-w-[90px] select-none sm:-top-14 lg:hidden"
            />
            <div className={contentCol}>
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    mergedText1 ||
                    '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
                }}
                className="preview-content h-auto w-full overflow-hidden break-words rounded-2xl bg-gradient-to-b from-[#F4BCA0]/90 to-[#E89B7C]/90 p-5 font-BaiJamjuree text-sm font-medium leading-relaxed text-[#472116] shadow-[0_4px_12px_rgba(120,50,20,0.18)] [overflow-wrap:anywhere] sm:rounded-3xl sm:p-8 sm:text-base lg:text-[17px]"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2 BAND (Desktop: Lamp Left + Gramophone Right anchored to photo row | Mobile: Gramophone + right star cluster) */}
        <div className="relative w-full py-6 sm:py-10 lg:py-[2.6vw]">
          {/* Mobile peeking gramophone top-right & right star cluster below it */}
          <img
            src="/assets/2027/mobile-gramophone.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 z-10 w-[16.9%] max-w-[130px] select-none sm:-top-32 lg:hidden"
          />
          <img
            src="/assets/2027/mobile-cluster-sec2-right.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-14 z-10 w-[8.7%] max-w-[68px] select-none sm:top-20 lg:hidden"
          />

          {/* Photo + Heading Row with responsive Lamp & Gramophone anchors */}
          <div className="relative w-full">
            {/* Desktop Sparkle above Lamp, Lamp Left (aligned to photo top), Gramophone Right (anchored from top so notes reach Section 1 coral box) */}
            <img
              src="/assets/2027/preview-sparkle-outline.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-[clamp(56px,5.2vw,105px)] left-[9.1%] z-10 hidden w-[2.9%] max-w-[55px] select-none lg:block"
            />
            <img
              src="/assets/2027/preview-lamp.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 hidden w-[29.7%] max-w-[570px] select-none lg:block"
            />
            <img
              src="/assets/2027/preview-gramophone.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-[clamp(180px,17.6vw,339px)] right-0 z-10 hidden w-[18.8%] max-w-[360px] select-none lg:block"
            />

            <div className={contentCol}>
              {/* Mobile single-line centered heading */}
              <h2 className="mb-5 bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-1.5 text-center text-[21px] font-extrabold leading-normal text-transparent sm:mb-8 sm:text-3xl lg:hidden">
                {section2MobileTitle}
              </h2>

              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <PreviewPhoto src={mergedImg2} caption={mergedDesc2} />
                </div>
                <div className="hidden flex-col items-end text-right lg:col-span-5 lg:flex">
                  {tagThai === 'ชมรม' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">ประโยชน์</p>
                      <p className="text-[clamp(22px,1.9vw,36px)]">ที่ได้รับจาก</p>
                      <p className="text-[clamp(20px,1.6vw,30px)]">การเข้าชมรม</p>
                    </div>
                  ) : tagThai === 'องค์กร' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">ตำแหน่ง</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">/หน้าที่</p>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">วิชา /</p>
                      <p className="text-[clamp(22px,1.9vw,36px)]">หลักสูตรเพิ่มเติม</p>
                      <p className="text-[clamp(22px,1.9vw,36px)]">ที่เรียน</p>
                    </div>
                  )}
                  <img
                    src="/assets/2027/preview-books.svg"
                    alt=""
                    aria-hidden="true"
                    className="mt-4 w-44 select-none xl:w-56"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2 Coral Text Box with Mobile left star cluster */}
          <div className="relative mt-5 w-full sm:mt-8">
            <img
              src="/assets/2027/mobile-cluster-sec2-left.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 left-[1.9%] z-10 w-[10.2%] max-w-[80px] select-none sm:-top-12 lg:hidden"
            />
            <div className={contentCol}>
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    mergedText2 ||
                    '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
                }}
                className="preview-content h-auto w-full overflow-hidden break-words rounded-2xl bg-gradient-to-b from-[#F4BCA0]/90 to-[#E89B7C]/90 p-5 font-BaiJamjuree text-sm font-medium leading-relaxed text-[#472116] shadow-[0_4px_12px_rgba(120,50,20,0.18)] [overflow-wrap:anywhere] sm:rounded-3xl sm:p-8 sm:text-base lg:text-[17px]"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3 BAND */}
        <div className="relative w-full py-6 sm:py-10 lg:py-[2.6vw]">
          {/* Mobile peeking lamp top-left, brown star + cross right, and small cross left */}
          <img
            src="/assets/2027/mobile-lamp.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-0 z-10 w-[42%] max-w-[260px] select-none sm:-top-28 lg:hidden"
          />
          <img
            src="/assets/2027/mobile-cluster-sec3-right.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[3.5%] top-0 z-10 w-[12.8%] max-w-[96px] select-none lg:hidden"
          />
          <img
            src="/assets/2027/mobile-cross-small.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-[4.5%] top-[38%] z-10 w-[3.4%] max-w-[26px] select-none lg:hidden"
          />

          {/* Photo + Heading Row with responsive Sparkle, Big Brown Star, & Floating Open Book anchors */}
          <div className="relative w-full">
            <img
              src="/assets/2027/preview-sparkle-outline.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 left-[10.2%] z-10 hidden w-[2.9%] max-w-[55px] select-none lg:block"
            />
            <img
              src="/assets/2027/preview-star-brown.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[clamp(24px,2.8vw,56px)] left-[9.8%] z-10 hidden w-[6.4%] max-w-[122px] select-none lg:block"
            />
            <img
              src="/assets/2027/preview-open-book-right.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-[clamp(44px,4.2vw,81px)] right-0 z-10 hidden w-[19.8%] max-w-[380px] select-none lg:block"
            />

            <div className={contentCol}>
              {/* Mobile single-line centered heading */}
              <h2 className="mb-5 bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-1.5 text-center text-2xl font-extrabold leading-normal text-transparent sm:mb-8 sm:text-3xl lg:hidden">
                {section3MobileTitle}
              </h2>

              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="hidden flex-col items-start text-left lg:col-span-5 lg:flex">
                  {tagThai === 'ชมรม' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">ผลงาน</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">ของชมรม</p>
                    </div>
                  ) : tagThai === 'องค์กร' ? (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(32px,3.1vw,60px)]">ผลงาน</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">ขององค์กร</p>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 font-extrabold leading-[1.3] text-transparent">
                      <p className="text-[clamp(28px,2.5vw,48px)]">ความน่าสนใจ</p>
                      <p className="text-[clamp(32px,3.1vw,60px)]">ของ</p>
                      <p className="text-[clamp(28px,2.5vw,48px)]">สายการเรียน</p>
                    </div>
                  )}
                  <img
                    src="/assets/2027/preview-books.svg"
                    alt=""
                    aria-hidden="true"
                    className="mt-4 w-44 select-none xl:w-56"
                  />
                </div>
                <div className="lg:col-span-7">
                  <PreviewPhoto src={mergedImg3} caption={mergedDesc3} />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 Coral Text Box with Right Sparkle + Cross anchored beside it */}
          <div className="relative mt-5 w-full sm:mt-8">
            <img
              src="/assets/2027/preview-sparkle-right.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-[clamp(4px,0.8vw,16px)] right-[8.3%] z-10 hidden w-[7.6%] max-w-[146px] select-none lg:block"
            />

            <div className={contentCol}>
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    mergedText3 ||
                    '<p class="opacity-60">ยังไม่ได้กรอกรายละเอียดในหัวข้อนี้</p>',
                }}
                className="preview-content h-auto w-full overflow-hidden break-words rounded-2xl bg-gradient-to-b from-[#F4BCA0]/90 to-[#E89B7C]/90 p-5 font-BaiJamjuree text-sm font-medium leading-relaxed text-[#472116] shadow-[0_4px_12px_rgba(120,50,20,0.18)] [overflow-wrap:anywhere] sm:rounded-3xl sm:p-8 sm:text-base lg:text-[17px]"
              />
            </div>
          </div>
        </div>

        {/* REVIEWS BAND (Feather Quill Left, Open Book Right on Mobile, Brown Star Right on Desktop) */}
        <div className="relative w-full pb-20 pt-10 sm:pb-28 sm:pt-14 lg:min-h-[clamp(480px,34vw,640px)] lg:pb-36">
          {/* Mobile feather quill cluster left, open book right, sparkle+cross right, star cluster lower-left */}
          <img
            src="/assets/2027/mobile-quill-cluster.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 left-0 z-10 w-[24.1%] max-w-[175px] select-none sm:-top-20 lg:hidden"
          />
          <img
            src="/assets/2027/mobile-open-book-reviews-right.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-0 z-10 w-[23.5%] max-w-[170px] select-none sm:-top-14 lg:hidden"
          />
          <img
            src="/assets/2027/mobile-cluster-reviews-right.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[2%] top-40 z-10 w-[7.8%] max-w-[62px] select-none sm:top-48 lg:hidden"
          />
          <img
            src="/assets/2027/mobile-cluster-reviews-left.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-[2.5%] z-10 w-[12.5%] max-w-[96px] select-none sm:bottom-14 lg:hidden"
          />

          {/* Desktop feather quill left + brown star right */}
          <img
            src="/assets/2027/preview-quill.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-2 z-10 hidden w-[18.2%] max-w-[350px] select-none lg:block"
          />
          <img
            src="/assets/2027/preview-star-brown.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-20 right-[3.6%] z-10 hidden w-[7%] max-w-[134px] select-none lg:block"
          />

          <div className={contentCol}>
            <div className="mb-8 flex items-center justify-center space-x-3 sm:mb-12 sm:space-x-5">
              <div className="h-[2.5px] max-w-[200px] flex-1 rounded-full bg-[#75311D] sm:h-[3px]" />
              <h2 className="bg-gradient-to-b from-[#A4481E] to-[#5C2412] bg-clip-text py-2 text-center text-2xl font-extrabold leading-normal text-transparent sm:text-4xl lg:text-5xl">
                รีวิวจากรุ่นพี่
              </h2>
              <div className="h-[2.5px] max-w-[200px] flex-1 rounded-full bg-[#75311D] sm:h-[3px]" />
            </div>

            {mergedReviews.length === 0 ? (
              <div className="rounded-2xl border border-[#75311D]/20 bg-[#FFF7EB]/70 p-8 text-center text-sm text-[#75311D]/80">
                ยังไม่มีรีวิวจากรุ่นพี่
              </div>
            ) : (
              <div className="flex flex-col space-y-8 sm:space-y-10">
                {mergedReviews.map((review, index) => {
                  const isReversed = index % 2 === 1
                  return (
                    <div
                      key={index}
                      className={`flex flex-row items-start gap-3 sm:gap-6 ${
                        isReversed ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <div
                        className={`flex shrink-0 flex-col ${
                          isReversed ? 'items-end text-right' : 'items-start text-left'
                        }`}
                      >
                        <ReviewAvatar src={review.profile} />
                        <div className="mt-2 max-w-[90px] break-words text-[#75311D] [overflow-wrap:anywhere] sm:mt-3 sm:max-w-[160px]">
                          <p className="text-sm font-bold sm:text-xl lg:text-2xl">
                            {review.nick || 'ชื่อ'}
                          </p>
                          <p className="text-[10px] sm:text-sm lg:text-base">
                            เตรียมอุดม {review.gen || '-'}
                          </p>
                          <p className="text-[10px] opacity-80 sm:text-sm lg:text-base">
                            {review.contact || '-'}
                          </p>
                        </div>
                      </div>

                      <div className="relative flex min-h-[140px] min-w-0 flex-1 flex-col justify-start overflow-hidden rounded-2xl bg-gradient-to-br from-[#6B2D16] via-[#883D22] to-[#A44E2D] p-5 text-[#FFF3DF] shadow-lg sm:min-h-[200px] sm:p-8 lg:min-h-[230px] lg:p-9">
                        <div className="absolute left-3 top-3 opacity-80 sm:left-5 sm:top-5">
                          <DoubleQuoteUp className="h-3.5 w-3.5 text-[#FFE5B7] sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                        </div>
                        <div
                          dangerouslySetInnerHTML={{
                            __html:
                              review.content || '<p class="opacity-70">ยังไม่ได้กรอกข้อความรีวิว</p>',
                          }}
                          className="preview-content h-auto w-full break-words px-3 py-3 font-BaiJamjuree text-xs leading-relaxed text-[#FFF3DF] [overflow-wrap:anywhere] sm:px-4 sm:py-4 sm:text-sm lg:text-base"
                        />
                        <div className="absolute bottom-3 right-3 opacity-80 sm:bottom-5 sm:right-5">
                          <DoubleQuoteDown className="h-3.5 w-3.5 text-[#FFE5B7] sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* 2027 Cozy Bookshelf & Sofa Footer SVG (Mobile vs Desktop) */}
        <div className="relative z-10 mt-auto w-full">
          <img
            src="/assets/2027/mobile-footer.svg"
            alt=""
            aria-hidden="true"
            className="block w-full select-none object-cover lg:hidden"
          />
          <img
            src="/assets/2027/preview-footer.svg"
            alt=""
            aria-hidden="true"
            className="hidden w-full select-none object-cover lg:block"
          />
        </div>
      </div>
    </section>
  )
}

export default PreviewGeneralForm