import fs from 'fs'
import path from 'path'

import { AllData } from '@/libs/data'
import { supabaseAdmin } from './db'

interface LegacyReview {
  name: string
  gen: string
  contact: string
  review: string
}

async function upsertLegacyReviews(key: string, item: any) {
  for (let count = 1; count <= 3; count++) {
    const review = item[`review_${count}`] as LegacyReview | undefined
    if (review && review.review) {
      await supabaseAdmin.from('reviews').upsert(
        {
          key,
          count: count.toString(),
          profile: item[`imgprofile${count}`] || '',
          nick: review.name || '',
          gen: review.gen || '',
          contact: review.contact || '',
          content: review.review || '',
        },
        { onConflict: 'key,count' },
      )
    }
  }
}

export async function importClubData() {
  const filePath = path.join(process.cwd(), 'src/libs/old_data/test.clubs.json')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as any[]
  for (const item of data) {
    const key = Object.keys(AllData.Clubs).find(
      (k) => AllData.Clubs[k as keyof typeof AllData.Clubs] === item.name,
    )
    if (!key) continue

    await supabaseAdmin
      .from('clubs')
      .update({
        thainame: item.name,
        name: item.engname || '',
        members: String(item.members || '').replace(/\D/g, '') || '0',
        ig: String(item.ig || '').trim(),
        fb: String(item.facebook || '').trim(),
        others: String(item.others || '').trim(),
        activities: item.clubsactivity || '',
        benefits: item.benefits || '',
        working: item.workings || '',
        captureimg1: item.image1 || '',
        captureimg2: item.image2 || '',
        captureimg3: item.image3 || '',
        logo: item.logo || '',
      })
      .eq('key', key)

    await upsertLegacyReviews(key, item)
  }
}

export async function importProgramData() {
  const filePath = path.join(process.cwd(), 'src/libs/old_data/test.lesson-plans.json')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as any[]
  for (const item of data) {
    const key = Object.keys(AllData.Programs).find(
      (k) => AllData.Programs[k as keyof typeof AllData.Programs] === item.name,
    )
    if (!key) continue

    await supabaseAdmin
      .from('programs')
      .update({
        thainame: item.name,
        name: item.engname || '',
        members: String(item.members || '').replace(/\D/g, '') || '0',
        ig: String(item.ig || '').trim(),
        fb: String(item.facebook || '').trim(),
        others: String(item.others || '').trim(),
        admissions: item.admission || '',
        courses: item.subjects || '',
        interests: item.interests || '',
        captureimg1: item.image1 || '',
        captureimg2: item.image2 || '',
        captureimg3: item.image3 || '',
      })
      .eq('key', key)

    await upsertLegacyReviews(key, item)
  }
}

export async function importGiftedData() {
  const filePath = path.join(process.cwd(), 'src/libs/old_data/test.gifteds.json')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as any[]
  for (const item of data) {
    const key = Object.keys(AllData.Gifted).find(
      (k) => AllData.Gifted[k as keyof typeof AllData.Gifted] === item.name,
    )
    if (!key) continue

    await supabaseAdmin
      .from('gifted')
      .update({
        thainame: item.name,
        name: item.engname || '',
        members: String(item.members || '').replace(/\D/g, '') || '0',
        ig: String(item.ig || '').trim(),
        fb: String(item.facebook || '').trim(),
        others: String(item.others || '').trim(),
        admissions: item.admission || '',
        courses: item.subjects || '',
        interests: item.interests || '',
        captureimg1: item.image1 || '',
        captureimg2: item.image2 || '',
        captureimg3: item.image3 || '',
      })
      .eq('key', key)

    await upsertLegacyReviews(key, item)
  }
}

export async function importOrganizationData() {
  const filePath = path.join(process.cwd(), 'src/libs/old_data/test.organizations.json')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as any[]
  for (const item of data) {
    const key = Object.keys(AllData.Organizations).find(
      (k) => AllData.Organizations[k as keyof typeof AllData.Organizations] === item.name,
    )
    if (!key) continue

    await supabaseAdmin
      .from('organizations')
      .update({
        thainame: item.name,
        name: item.engname || '',
        members: String(item.members || '').replace(/\D/g, '') || '0',
        ig: String(item.ig || '').trim(),
        fb: String(item.facebook || '').trim(),
        others: String(item.others || '').trim(),
        activities: item.organizationdo || '',
        position: item.position || '',
        working: item.working || '',
        captureimg1: item.image1 || '',
        captureimg2: item.image2 || '',
        captureimg3: item.image3 || '',
      })
      .eq('key', key)

    await upsertLegacyReviews(key, item)
  }
}
