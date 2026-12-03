'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useState } from 'react'
import { Tag } from '@utils/type'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import { toast, Toaster } from 'react-hot-toast'
import Swal from 'sweetalert2'
import * as Yup from 'yup'

import LogoutButton from '@/components/LogoutButton'
import { AllData } from '@/libs/data'
import { postRecord } from './Forms.action'

type FormProps = {
  dataRecord: {
    email: string
    tag?: string
    key?: string
  }
}

const Forms: React.FC<FormProps> = ({ dataRecord }) => {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { Programs, Clubs, Gifted, Organizations } = AllData

  const tagOptions = useMemo(
    () => [
      { key: 'สายการเรียน', value: Tag.PROGRAM, options: Programs },
      { key: 'ชมรม', value: Tag.CLUB, options: Clubs },
      { key: 'โครงการพัฒนาความสามารถพิเศษ', value: Tag.GIFTED, options: Gifted },
      { key: 'องค์กรนักเรียน', value: Tag.ORGANIZATION, options: Organizations },
    ],
    [Programs, Clubs, Gifted, Organizations],
  )

  const validationSchema = Yup.object({
    tagOptions: Yup.string().required('กรุณาเลือกประเภท'),
    keyOptions: Yup.string().required('กรุณาเลือกข้อมูล'),
  })

  const onSubmit = useCallback(
    async (values: { tagOptions: string; keyOptions: string }) => {
      const selectedTag = tagOptions.find((tag) => tag.value === values.tagOptions)
      const selectedName = selectedTag
        ? (selectedTag.options as Record<string, string>)[values.keyOptions] || ''
        : ''
      const result = await Swal.fire({
        title: 'ยืนยันการบันทึกข้อมูล?',
        html: `คุณต้องการบันทึก <p><b>${selectedTag?.key === 'ชมรม' ? selectedTag?.key : ''}${selectedName}</b></p> หรือไม่?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'ยืนยัน',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#A4481E',
      })

      if (result.isConfirmed) {
        setIsSubmitting(true)
        const loadingToastId = toast.loading('กำลังบันทึกข้อมูล...')

        try {
          dataRecord.tag = values.tagOptions
          dataRecord.key = values.keyOptions
          const response = await postRecord(dataRecord)

          if (response?.status === 201) {
            toast.success('บันทึกข้อมูลสำเร็จ', { id: loadingToastId })
            router.push('/account')
            router.refresh()
          } else {
            const errorMessages: Record<number, string> = {
              400: 'มีผู้ใช้ได้บันทึกข้อมูลนี้แล้ว กรุณาติดต่อผู้ดูแล',
              403: 'กรุณาใช้อีเมลโรงเรียนเตรียมอุดมศึกษา',
              500: 'เกิดข้อผิดพลาด',
            }
            toast.error(errorMessages[response?.status ?? 500] || 'เกิดข้อผิดพลาดที่เซิฟเวอร์', {
              id: loadingToastId,
            })
          }
        } catch {
          toast.error('เกิดข้อผิดพลาดที่เซิฟเวอร์', { id: loadingToastId })
        } finally {
          setIsSubmitting(false)
        }
      }
    },
    [dataRecord, router, tagOptions],
  )

  return (
    <main className="relative flex min-h-screen w-screen items-center justify-center overflow-hidden bg-[#472116] p-4">
      <Toaster position="top-center" />

      {/* 2027 Warm Organic Terracotta Waves SVG */}
      <img
        src="/assets/2027/forms-bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />

      <Formik
        initialValues={{ tagOptions: '', keyOptions: '' }}
        validationSchema={validationSchema}
        onSubmit={onSubmit}
      >
        {({ values, setFieldValue }) => {
          const selectedTag = tagOptions.find((opt) => opt.value === values.tagOptions)
          const defaultOptionText = selectedTag ? selectedTag.key : 'กรุณาเลือก'
          const isKeyOptionsDisabled = !values.tagOptions

          return (
            <Form className="relative z-20 w-full max-w-2xl">
              <div className="flex flex-col items-center justify-center space-y-6 rounded-[20px] bg-white px-6 py-10 text-[#472116] shadow-2xl sm:px-14 sm:py-12">
                <h1 className="text-3xl font-extrabold text-[#232323]">กรอกข้อมูล</h1>

                <div className="relative w-full max-w-md rounded-lg border border-[#C8C8C8] px-4 py-3">
                  <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-xs text-[#A9A9A9]">
                    Email
                  </span>
                  <p className="truncate text-sm text-[#A9A9A9] sm:text-base">{dataRecord.email}</p>
                </div>

                <div className="flex w-full max-w-xs flex-col space-y-2.5 text-left">
                  <p className="text-sm font-medium text-[#232323]">ประเภท</p>
                  {tagOptions.map(({ key, value }) => (
                    <label
                      key={value}
                      htmlFor={value}
                      className="flex cursor-pointer items-center space-x-3 text-sm text-[#232323] sm:text-base"
                    >
                      <Field
                        type="radio"
                        id={value}
                        name="tagOptions"
                        value={value}
                        className="h-4 w-4 accent-[#A4481E]"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          setFieldValue('tagOptions', e.target.value)
                          setFieldValue('keyOptions', '')
                        }}
                      />
                      <span>{key}</span>
                    </label>
                  ))}
                </div>

                <div className="w-full max-w-xs">
                  <Field
                    as="select"
                    name="keyOptions"
                    className={`w-full rounded-lg border border-[#C8C8C8] bg-white px-4 py-3 text-sm focus:border-[#A4481E] focus:outline-none sm:text-base ${
                      values.keyOptions ? 'text-[#232323]' : 'text-[#A9A9A9]'
                    }`}
                    disabled={isKeyOptionsDisabled}
                  >
                    <option value="" disabled hidden>
                      {defaultOptionText}
                    </option>
                    {Object.entries(selectedTag?.options || {}).map(([code, name]) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </Field>
                </div>

                <div className="flex flex-col items-center space-y-1 text-xs text-red-600">
                  <ErrorMessage name="tagOptions" component="div" />
                  <ErrorMessage name="keyOptions" component="div" />
                </div>

                <button
                  className={`rounded-lg border border-[#472116] px-8 py-2 text-sm font-semibold uppercase tracking-wide text-[#472116] transition-all duration-200 hover:bg-[#472116] hover:text-white active:scale-95 ${
                    isSubmitting ? 'cursor-not-allowed opacity-50' : ''
                  }`}
                  type="submit"
                  disabled={isSubmitting}
                >
                  SUBMIT
                </button>

                <LogoutButton disabled={isSubmitting} />
              </div>
            </Form>
          )
        }}
      </Formik>
    </main>
  )
}

export default Forms
