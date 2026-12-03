import crypto from 'crypto'
import { error } from 'elysia'

import { supabaseAdmin } from '@/libs/supabase/admin'

function getBucketName() {
  return (process.env.SUPABASE_STORAGE_BUCKET || 'oph-media').trim()
}

function sanitizeFolder(folder: string): string {
  return folder
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      // Decode any percent-encoded string first, then convert non-ASCII/special chars safely
      let decoded = segment
      try {
        decoded = decodeURIComponent(segment)
      } catch {
        decoded = segment
      }
      if (/^[a-zA-Z0-9_-]+$/.test(decoded)) {
        return decoded
      }
      const asciiPrefix = decoded.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16)
      const hash = crypto.createHash('sha1').update(decoded).digest('hex').slice(0, 12)
      return asciiPrefix ? `${asciiPrefix}-${hash}` : `key-${hash}`
    })
    .join('/')
}

async function ensureBucketExists(bucket: string) {
  const { error: createErr } = await supabaseAdmin.storage.createBucket(bucket, {
    public: true,
  })
  if (createErr) {
    const msg = (createErr.message || '').toLowerCase()
    if (!msg.includes('already exists') && !msg.includes('duplicate') && !msg.includes('409')) {
      throw createErr
    }
  }
}

export const uploadImage = async (
  file: File | undefined,
  folder = 'uploads',
): Promise<string | undefined> => {
  try {
    if (!file || typeof file === 'string') return undefined
    if (typeof file.size === 'number' && file.size === 0) return undefined

    const bucket = getBucketName()
    const safeFolder = sanitizeFolder(folder)
    const arrayBuffer = await file.arrayBuffer()
    const bytes = new Uint8Array(arrayBuffer)
    const rawExt = file.name?.split('.').pop()?.toLowerCase() || ''
    const safeExt = /^[a-z0-9]{1,8}$/.test(rawExt) ? rawExt : 'png'
    const filePath = `${safeFolder}/${Date.now()}-${crypto.randomUUID()}.${safeExt}`
    const contentType = file.type && file.type.includes('/') ? file.type : 'image/png'

    let { error: uploadError } = await supabaseAdmin.storage.from(bucket).upload(filePath, bytes, {
      contentType,
      upsert: true,
    })

    // If bucket doesn't exist yet on self-hosted Supabase, create it and retry once
    if (uploadError && (uploadError.message || '').toLowerCase().includes('not found')) {
      await ensureBucketExists(bucket)
      const retry = await supabaseAdmin.storage.from(bucket).upload(filePath, bytes, {
        contentType,
        upsert: true,
      })
      uploadError = retry.error
    }

    if (uploadError) {
      console.error('Supabase storage upload error:', {
        bucket,
        filePath,
        message: uploadError.message,
      })
      throw uploadError
    }

    const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath)
    return data.publicUrl
  } catch (err: any) {
    const detail = err?.message || 'Unknown storage error'
    console.error('Error while uploading image to Supabase Storage:', detail)
    throw error(500, `Error while uploading image: ${detail}`)
  }
}
