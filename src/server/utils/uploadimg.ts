import crypto from 'crypto'
import { error } from 'elysia'

import { supabaseAdmin } from '@/libs/supabase/admin'

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'oph-media'
let bucketEnsured = false

async function ensureBucketExists() {
  if (bucketEnsured) return
  const { data: buckets, error: listErr } = await supabaseAdmin.storage.listBuckets()
  if (!listErr && buckets?.some((b) => b.name === BUCKET)) {
    bucketEnsured = true
    return
  }
  const { error: createErr } = await supabaseAdmin.storage.createBucket(BUCKET, {
    public: true,
  })
  if (createErr && !createErr.message.toLowerCase().includes('already exists')) {
    throw createErr
  }
  bucketEnsured = true
}

export const uploadImage = async (
  file: File | undefined,
  folder = 'uploads',
): Promise<string | undefined> => {
  try {
    if (!file) throw new Error('No file provided')

    await ensureBucketExists()

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const rawExt = file.name?.split('.').pop()?.toLowerCase() || ''
    const safeExt = /^[a-z0-9]+$/.test(rawExt) ? rawExt : 'png'
    const filePath = `${folder}/${Date.now()}-${crypto.randomUUID()}.${safeExt}`

    const { error: uploadError } = await supabaseAdmin.storage.from(BUCKET).upload(filePath, buffer, {
      contentType: file.type || 'image/png',
      upsert: true,
    })

    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError)
      throw uploadError
    }

    const { data } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(filePath)
    return data.publicUrl
  } catch (err) {
    console.error('Error while uploading image to Supabase Storage:', err)
    throw error(500, 'Error while uploading image')
  }
}
