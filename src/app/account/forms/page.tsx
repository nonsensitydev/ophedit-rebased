import { redirect } from 'next/navigation'
import React from 'react'

import apiFunction from '@/components/api'
import Forms from '@/components/Forms'

export const dynamic = 'force-dynamic'

const FormikControl: React.FC = async () => {
  const response = await apiFunction('GET', '/user', {})
  if (response.status === 401 || !response.data) redirect('/')

  const dataRecord = {
    email: response.data.email,
    tag: '',
    key: '',
  }

  return <Forms dataRecord={dataRecord} />
}

export default FormikControl
