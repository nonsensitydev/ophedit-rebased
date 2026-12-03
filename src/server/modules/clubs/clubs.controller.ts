import type { Club } from '@utils/type'
import { AllData } from '@libs/data'
import { getClub, getUser } from '@middlewares/derive'
import { mapEntityRow, mapReviewRow, supabaseAdmin } from '@utils/db'
import { ReviewData, Status } from '@utils/type'
import { uploadImage } from '@utils/uploadimg'

export interface ClubData {
  error: string
  status?: string
  members: string
  ig: string
  fb: string
  others: string
  activities: string
  benefits: string
  working: string
  captureimg1?: File
  descimg1: string
  captureimg2?: File
  descimg2: string
  captureimg3?: File
  descimg3: string
  logo?: File
}

export const createClub = async (body: Club) => {
  const { count } = await supabaseAdmin
    .from('clubs')
    .select('key', { count: 'exact', head: true })
    .eq('email', body.email)
  if ((count ?? 0) > 0) return { status: 400, message: 'User already created a club' }

  const { data: existingRow } = await supabaseAdmin
    .from('clubs')
    .select('email')
    .eq('key', body.key)
    .maybeSingle()
  if (!existingRow || existingRow.email !== '')
    return { status: 400, message: 'Club key already exists' }

  try {
    const { data: club, error: clubErr } = await supabaseAdmin
      .from('clubs')
      .update({
        key: body.key,
        email: body.email,
        club_key: body.key,
        updated_by: body.email,
      })
      .eq('key', body.key)
      .select('*')
      .single()
    if (clubErr) throw clubErr

    const { error: userErr } = await supabaseAdmin
      .from('users')
      .update({
        tag: body.tag,
        key: body.key,
      })
      .eq('email', body.email)
    if (userErr) throw userErr

    return { status: 201, message: 'Created club successfully', data: mapEntityRow(club) }
  } catch (err) {
    return { status: 500, message: 'Error while creating club' }
  }
}

export const getClubByKey = async (key: keyof typeof AllData.Clubs) => {
  const clubData = (await getClub(key)).data
  try {
    return { status: 200, data: clubData }
  } catch (err) {
    return { status: 500, message: 'Error while getting club' }
  }
}

export const updateClubData = async (
  key: keyof typeof AllData.Clubs,
  body: ClubData,
  headers?: Headers,
) => {
  const clubData = (await getClub(key)).data
  const userData = (await getUser(headers)).data
  if (clubData.status === Status.APPROVED)
    return { status: 400, message: 'Club was already approved' }
  try {
    const folder = `clubs/${encodeURIComponent(String(key))}`
    const patch: Record<string, any> = {
      updated_by: userData?.email ?? '',
    }
    if (body.members !== undefined) patch.members = body.members
    if (body.ig !== undefined) patch.ig = body.ig
    if (body.fb !== undefined) patch.fb = body.fb
    if (body.others !== undefined) patch.others = body.others
    if (body.activities !== undefined) patch.activities = body.activities
    if (body.benefits !== undefined) patch.benefits = body.benefits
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
    if (body.logo !== undefined) patch.logo = await uploadImage(body.logo, folder)
    if (userData?.email === clubData.email) patch.status = Status.PENDING

    const { data: updatedClub, error: err } = await supabaseAdmin
      .from('clubs')
      .update(patch)
      .eq('key', key)
      .select('*')
      .single()
    if (err) throw err

    return { status: 200, message: 'Updated club successfully', data: mapEntityRow(updatedClub) }
  } catch (err) {
    return { status: 500, message: 'Error while updating club' }
  }
}

export const getClubReviews = async (key: keyof typeof AllData.Clubs) => {
  const clubData = (await getClub(key)).data
  try {
    const { data: reviews, error: err } = await supabaseAdmin
      .from('reviews')
      .select('*')
      .eq('key', clubData.key)
      .order('count', { ascending: true })
    if (err) throw err
    return {
      status: 200,
      message: 'Getting reviews successfully',
      data: (reviews ?? []).map(mapReviewRow),
    }
  } catch (err) {
    return { status: 500, message: 'Error while getting reviews' }
  }
}

export const createClubReview = async (key: keyof typeof AllData.Clubs) => {
  const clubData = (await getClub(key)).data
  const { count } = await supabaseAdmin
    .from('reviews')
    .select('id', { count: 'exact', head: true })
    .eq('key', clubData.key)
  if ((count ?? 0) >= 3) return { status: 400, message: 'Reviews reached limit' }
  try {
    const nextCount = ((count ?? 0) + 1).toString()
    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .insert({
        key: clubData.key,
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
    return { status: 201, message: 'Created review successfully', data: mapReviewRow(review) }
  } catch (err) {
    return { status: 500, message: 'Error while creating review' }
  }
}

export const updateClubReview = async (
  key: keyof typeof AllData.Clubs,
  count: string,
  body: ReviewData,
) => {
  const clubData = (await getClub(key)).data
  const { data: reviewData } = await supabaseAdmin
    .from('reviews')
    .select('*')
    .eq('key', clubData.key)
    .eq('count', count)
    .maybeSingle()

  try {
    const folder = `reviews/${encodeURIComponent(String(clubData.key))}`
    const profileUrl =
      body.profile !== undefined ? await uploadImage(body.profile, folder) : reviewData?.profile ?? ''

    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .upsert(
        {
          key: clubData.key,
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

export const deleteClubReview = async (key: keyof typeof AllData.Clubs, id: string) => {
  const clubData = (await getClub(key)).data
  try {
    const { error: err } = await supabaseAdmin
      .from('reviews')
      .delete()
      .eq('key', clubData.key)
      .eq('count', id)
    if (err) throw err
    return { status: 200, message: 'Deleting review successfully' }
  } catch (err) {
    return { status: 500, message: 'Error while deleting review' }
  }
}
