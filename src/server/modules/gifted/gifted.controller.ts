import type { Gifted } from '@utils/type'
import { AllData } from '@libs/data'
import { getGifted, getUser } from '@middlewares/derive'
import { mapEntityRow, mapReviewRow, supabaseAdmin } from '@utils/db'
import { ReviewData, Status } from '@utils/type'
import { uploadImage } from '@utils/uploadimg'

export interface GiftedData {
  error: string
  status?: string
  members: string
  ig: string
  fb: string
  others: string
  admissions: string
  courses: string
  interests: string
  captureimg1?: File
  descimg1: string
  captureimg2?: File
  descimg2: string
  captureimg3?: File
  descimg3: string
}

export const createGifted = async (body: Gifted) => {
  const { count } = await supabaseAdmin
    .from('gifted')
    .select('key', { count: 'exact', head: true })
    .eq('email', body.email)
  if ((count ?? 0) > 0) return { status: 400, message: 'User already created an gifted' }

  const { data: existingRow } = await supabaseAdmin
    .from('gifted')
    .select('email')
    .eq('key', body.key)
    .maybeSingle()
  if (!existingRow || existingRow.email !== '')
    return { status: 400, message: 'Gifted key already exists' }

  try {
    const { data: gifted, error: giftErr } = await supabaseAdmin
      .from('gifted')
      .update({
        key: body.key,
        email: body.email,
        updated_by: body.email,
      })
      .eq('key', body.key)
      .select('*')
      .single()
    if (giftErr) throw giftErr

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
      message: 'Creating gifted successful',
      data: mapEntityRow(gifted),
    }
  } catch (err) {
    return { status: 500, message: 'Error while creating gifted' }
  }
}

export const getGiftedByName = async (name: Gifted['key']) => {
  const giftedData = (await getGifted(name)).data
  try {
    return { status: 200, message: 'Getting gifted successfully', data: giftedData }
  } catch (err) {
    return { status: 500, message: 'Error while getting gifted' }
  }
}

export const updateGiftedData = async (
  name: keyof typeof AllData.Gifted,
  body: GiftedData,
  headers?: Headers,
) => {
  const giftedData = (await getGifted(name)).data
  const userData = (await getUser(headers)).data
  if (giftedData.status === Status.APPROVED)
    return { status: 400, message: 'Gifted was already approved' }
  try {
    const folder = `gifted/${encodeURIComponent(String(name))}`
    const patch: Record<string, any> = {
      updated_by: userData?.email ?? '',
    }
    if (body.status !== undefined) patch.status = body.status
    if (body.members !== undefined) patch.members = body.members
    if (body.ig !== undefined) patch.ig = body.ig
    if (body.fb !== undefined) patch.fb = body.fb
    if (body.others !== undefined) patch.others = body.others
    if (body.admissions !== undefined) patch.admissions = body.admissions
    if (body.courses !== undefined) patch.courses = body.courses
    if (body.interests !== undefined) patch.interests = body.interests
    if (body.descimg1 !== undefined) patch.descimg1 = body.descimg1
    if (body.descimg2 !== undefined) patch.descimg2 = body.descimg2
    if (body.descimg3 !== undefined) patch.descimg3 = body.descimg3
    if (body.captureimg1 !== undefined)
      patch.captureimg1 = await uploadImage(body.captureimg1, folder)
    if (body.captureimg2 !== undefined)
      patch.captureimg2 = await uploadImage(body.captureimg2, folder)
    if (body.captureimg3 !== undefined)
      patch.captureimg3 = await uploadImage(body.captureimg3, folder)
    if (userData?.email === giftedData.email) patch.status = Status.PENDING

    const { data: updatedGifted, error: err } = await supabaseAdmin
      .from('gifted')
      .update(patch)
      .eq('key', name)
      .select('*')
      .single()
    if (err) throw err

    return {
      status: 200,
      message: 'Updating gifted data successfully',
      data: mapEntityRow(updatedGifted),
    }
  } catch (err) {
    return { status: 500, message: 'Error while updating gifted' }
  }
}

export const getGiftedReviews = async (name: keyof typeof AllData.Gifted) => {
  const giftedData = (await getGifted(name)).data
  try {
    const { data: reviewData, error: err } = await supabaseAdmin
      .from('reviews')
      .select('*')
      .eq('key', giftedData.key)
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

export const createGiftedReview = async (name: keyof typeof AllData.Gifted) => {
  const giftedData = (await getGifted(name)).data
  const { count } = await supabaseAdmin
    .from('reviews')
    .select('id', { count: 'exact', head: true })
    .eq('key', giftedData.key)
  if ((count ?? 0) >= 3) return { status: 400, message: 'Reviews reached limit' }
  try {
    const nextCount = ((count ?? 0) + 1).toString()
    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .insert({
        key: giftedData.key,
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
    return {
      status: 200,
      message: 'Creating review successfully',
      data: mapReviewRow(review),
    }
  } catch (err) {
    return { status: 500, message: 'Error while creating review' }
  }
}

export const updateGiftedReview = async (
  name: keyof typeof AllData.Gifted,
  count: string,
  body: ReviewData,
) => {
  const giftedData = (await getGifted(name)).data
  const { data: reviewData } = await supabaseAdmin
    .from('reviews')
    .select('*')
    .eq('key', giftedData.key)
    .eq('count', count)
    .maybeSingle()

  try {
    const folder = `reviews/${encodeURIComponent(String(giftedData.key))}`
    const profileUrl =
      body.profile !== undefined ? await uploadImage(body.profile, folder) : reviewData?.profile ?? ''

    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .upsert(
        {
          key: giftedData.key,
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
    return {
      status: 200,
      message: 'Updating review successfully',
      data: mapReviewRow(review),
    }
  } catch (err) {
    return { status: 500, message: 'Error while updating review' }
  }
}

export const deleteGiftedReview = async (name: keyof typeof AllData.Gifted, id: string) => {
  const giftedData = (await getGifted(name)).data
  try {
    const { error: err } = await supabaseAdmin
      .from('reviews')
      .delete()
      .eq('key', giftedData.key)
      .eq('count', id)
    if (err) throw err
    return { status: 200, message: 'Deleting review successfully' }
  } catch (err) {
    return { status: 500, message: 'Error while deleting review' }
  }
}
