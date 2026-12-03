import { redirect } from 'next/navigation'

import apiFunction from '@/components/api'
import ClubForm from '@/components/Form/ClubForm'
import GiftedForm from '@/components/Form/GiftedForm'
import OrganizationsForm from '@/components/Form/OrganizationsForm'
import ProgramForm from '@/components/Form/ProgramForm'
import { Status, Tag } from '@/server/utils/type'

export const dynamic = 'force-dynamic'

export default async function Form({ params }: { params: { editingformId: string } }) {
  const response = await apiFunction('GET', '/user', {})
  if (response.status === 401 || !response.data) redirect('/')
  const { tag, key } = response.data
  if (!tag || !key) redirect('/account/forms')
  const userForm = await apiFunction('GET', `/${tag}/${key}/`, {})
  if (!userForm?.data?.data) redirect('/account')
  const { status } = userForm.data.data
  if (status === Status.APPROVED) redirect(`/preview/${tag}`)
  if (params.editingformId !== tag) {
    redirect(`/editingform/${tag}`)
  }

  return (
    <div>
      {params.editingformId === Tag.CLUB && <ClubForm />}
      {params.editingformId === Tag.ORGANIZATION && <OrganizationsForm />}
      {params.editingformId === Tag.PROGRAM && <ProgramForm />}
      {params.editingformId === Tag.GIFTED && <GiftedForm />}
    </div>
  )
}
