import { redirect } from 'next/navigation'

import apiFunction from '@/components/api'
import PreviewClubForm from '@/components/Preview/PreviewClubForm'
import PreviewGiftedForm from '@/components/Preview/PreviewGiftedForm'
import PreviewOrganizationForm from '@/components/Preview/PreviewOrganizationForm'
import PreviewProgramForm from '@/components/Preview/PreviewProgramForm'
import { Tag } from '@/server/utils/type'

export const dynamic = 'force-dynamic'

export default async function Form({ params }: { params: { previewformId: string } }) {
  const response = await apiFunction('GET', '/user', {})
  if (response.status === 401 || !response.data) redirect('/')
  const { tag } = response.data
  if (!tag) redirect('/account')
  if (params.previewformId !== tag) {
    redirect(`/preview/${tag}`)
  }

  return (
    <div>
      {params.previewformId === Tag.CLUB && <PreviewClubForm />}
      {params.previewformId === Tag.ORGANIZATION && <PreviewOrganizationForm />}
      {params.previewformId === Tag.PROGRAM && <PreviewProgramForm />}
      {params.previewformId === Tag.GIFTED && <PreviewGiftedForm />}
    </div>
  )
}
