import type { Organization } from '@utils/type'
import { AllData } from '@libs/data'
import { getOrganization, getUser } from '@middlewares/derive'
import { mapEntityRow, mapReviewRow, supabaseAdmin } from '@utils/db'
import { ReviewData, Status } from '@utils/type'
import { uploadImage } from '@utils/uploadimg'

export interface OrganizationData {
  error: string
  status?: string
  members: string
  ig: string
  fb: string
  others: string
  activities: string
  position: string
  working: string
  captureimg1?: File
  descimg1: string
  captureimg2?: File
  descimg2: string
  captureimg3?: File
  descimg3: string
}

export const createOrganization = async (body: Organization) => {
  const { count } = await supabaseAdmin
    .from('organizations')
    .select('key', { count: 'exact', head: true })
    .eq('email', body.email)
  if ((count ?? 0) > 0) return { status: 400, message: 'User already created an organization' }

  const { data: existingRow } = await supabaseAdmin
    .from('organizations')
    .select('email')
    .eq('key', body.key)
    .maybeSingle()
  if (!existingRow || existingRow.email !== '')
    return { status: 400, message: 'Organization key already exists' }

  try {
    const { data: organization, error: orgErr } = await supabaseAdmin
      .from('organizations')
      .update({
        key: body.key,
        email: body.email,
        updated_by: body.email,
      })
      .eq('key', body.key)
      .select('*')
      .single()
    if (orgErr) throw orgErr

    const { error: userErr } = await supabaseAdmin
      .from('users')
      .update({
        tag: body.tag,
        key: body.key,
      })
      .eq('email', body.email)
    if (userErr) throw userErr

    return {
      status: 201,
      message: 'Creating organization successfully',
      data: mapEntityRow(organization),
    }
  } catch (err) {
    return { status: 500, message: 'Error while creating organization' }
  }
}

export const getOrganizationByName = async (name: Organization['key']) => {
  const organizationData = (await getOrganization(name)).data
  try {
    return { status: 200, message: 'Getting organization successfully', data: organizationData }
  } catch (err) {
    return { status: 500, message: 'Error while getting organization' }
  }
}

export const updateOrganizationData = async (
  name: keyof typeof AllData.Organizations,
  body: OrganizationData,
  headers?: Headers,
) => {
  const organizationData = (await getOrganization(name)).data
  const userData = (await getUser(headers)).data
  if (organizationData.status === Status.APPROVED)
    return { status: 400, message: 'Organization already approved' }
  try {
    const folder = `organizations/${encodeURIComponent(String(name))}`
    const patch: Record<string, any> = {
      updated_by: userData?.email ?? '',
    }
    if (body.members !== undefined) patch.members = body.members
    if (body.ig !== undefined) patch.ig = body.ig
    if (body.fb !== undefined) patch.fb = body.fb
    if (body.others !== undefined) patch.others = body.others
    if (body.activities !== undefined) patch.activities = body.activities
    if (body.position !== undefined) patch.position = body.position
    if (body.working !== undefined) patch.working = body.working
    if (body.descimg1 !== undefined) patch.descimg1 = body.descimg1
    if (body.descimg2 !== undefined) patch.descimg2 = body.descimg2
    if (body.descimg3 !== undefined) patch.descimg3 = body.descimg3
    if (body.captureimg1 !== undefined)
      patch.captureimg1 = await uploadImage(body.captureimg1, folder)
    if (body.captureimg2 !== undefined)
      patch.captureimg2 = await uploadImage(body.captureimg2, folder)
    if (body.captureimg3 !== undefined)
      patch.captureimg3 = await uploadImage(body.captureimg3, folder)
    if (userData?.email === organizationData.email) patch.status = Status.PENDING

    const { data: updatedOrganization, error: err } = await supabaseAdmin
      .from('organizations')
      .update(patch)
      .eq('key', name)
      .select('*')
      .single()
    if (err) throw err

    return {
      status: 200,
      message: 'Updating organization data successfully',
      data: mapEntityRow(updatedOrganization),
    }
  } catch (err) {
    return { status: 500, message: err }
  }
}

export const getOrganizationReviews = async (name: keyof typeof AllData.Organizations) => {
  const organizationData = (await getOrganization(name)).data
  try {
    const { data: reviewData, error: err } = await supabaseAdmin
      .from('reviews')
      .select('*')
      .eq('key', organizationData.key)
      .order('count', { ascending: true })
    if (err) throw err
    return {
      status: 200,
      message: 'Getting reviews successfully',
      data: (reviewData ?? []).map(mapReviewRow),
    }
  } catch (err) {
    return { status: 500, message: 'Error while getting reviews' }
  }
}

export const createOrganizationReview = async (name: keyof typeof AllData.Organizations) => {
  const organizationData = (await getOrganization(name)).data
  const { count } = await supabaseAdmin
    .from('reviews')
    .select('id', { count: 'exact', head: true })
    .eq('key', organizationData.key)
  if ((count ?? 0) >= 3) return { status: 400, message: 'Review reachs limit' }
  try {
    const nextCount = ((count ?? 0) + 1).toString()
    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .insert({
        key: organizationData.key,
        count: nextCount,
        profile: '',
        nick: '',
        gen: '',
        contact: '',
        content: '',
      })
      .select('*')
      .single()
    if (err) throw err
    return { status: 201, message: 'Creating review successfully', data: mapReviewRow(review) }
  } catch (err) {
    return { status: 500, message: 'Error while creating review' }
  }
}

export const updateOrganizationReview = async (
  name: keyof typeof AllData.Organizations,
  count: string,
  body: ReviewData,
) => {
  const organizationData = (await getOrganization(name)).data
  const { data: reviewData } = await supabaseAdmin
    .from('reviews')
    .select('*')
    .eq('key', organizationData.key)
    .eq('count', count)
    .maybeSingle()

  try {
    const folder = `reviews/${encodeURIComponent(String(organizationData.key))}`
    const profileUrl =
      body.profile !== undefined ? await uploadImage(body.profile, folder) : reviewData?.profile ?? ''

    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .upsert(
        {
          key: organizationData.key,
          count,
          profile: profileUrl,
          nick: body.nick,
          gen: body.gen,
          contact: body.contact,
          content: body.content,
        },
        { onConflict: 'key,count' },
      )
      .select('*')
      .single()
    if (err) throw err
    return { status: 200, message: 'Updating review successfully', data: mapReviewRow(review) }
  } catch (err) {
    return { status: 500, message: 'Error while updating review' }
  }
}

export const deleteOrganizationReview = async (
  name: keyof typeof AllData.Organizations,
  id: string,
) => {
  const organizationData = (await getOrganization(name)).data
  try {
    const { error: err } = await supabaseAdmin
      .from('reviews')
      .delete()
      .eq('key', organizationData.key)
      .eq('count', id)
    if (err) throw err
    return { status: 200, message: 'Deleting review successfully' }
  } catch (err) {
    console.log(err)
    return { status: 500, message: 'Error while deleting review' }
  }
}
