import fs from 'fs/promises'
import path from 'path'
import { AllData } from '@libs/data'
import { getClubReviews } from '@modules/clubs/clubs.controller'
import { getOrganizationReviews } from '@modules/organizations/organizations.controller'
import { getProgramReviews } from '@modules/programs/programs.controller'
import { mapEntityRow, supabaseAdmin } from '@utils/db'
import { Status, Tag } from '@utils/type'
import axios from 'axios'
import { Workbook } from 'exceljs'

import { getGiftedReviews } from '@/server/modules/gifted/gifted.controller'

function tableForTag(tag: string) {
  switch (tag) {
    case Tag.CLUB:
      return 'clubs'
    case Tag.ORGANIZATION:
      return 'organizations'
    case Tag.PROGRAM:
      return 'programs'
    case Tag.GIFTED:
      return 'gifted'
    default:
      return null
  }
}

export const updateStatus = async (tag: Tag, key: string, status: Status, errorMsg: string) => {
  try {
    const table = tableForTag(tag)
    if (!table) return { status: 400, message: 'Invalid tag' }

    const { error: err } = await supabaseAdmin
      .from(table)
      .update({
        status,
        error: errorMsg,
      })
      .eq('key', key)

    if (err) throw err
    return { status: 200, message: `Updating status: ${status} successfully` }
  } catch (err) {
    return { status: 500, message: 'Error while updating status' }
  }
}

export const getAllData = async () => {
  try {
    const [programsRes, giftedRes, clubsRes, organizationsRes] = await Promise.all([
      supabaseAdmin.from('programs').select('key, tag, thainame, status'),
      supabaseAdmin.from('gifted').select('key, tag, thainame, status'),
      supabaseAdmin.from('clubs').select('key, tag, thainame, status'),
      supabaseAdmin.from('organizations').select('key, tag, thainame, status'),
    ])

    if (programsRes.error || giftedRes.error || clubsRes.error || organizationsRes.error) {
      throw programsRes.error || giftedRes.error || clubsRes.error || organizationsRes.error
    }

    return {
      status: 200,
      message: 'Getting all data successfully',
      data: {
        clubs: clubsRes.data ?? [],
        organizations: organizationsRes.data ?? [],
        programs: programsRes.data ?? [],
        gifted: giftedRes.data ?? [],
      },
    }
  } catch (err) {
    return { status: 500, message: 'Error while getting all data' }
  }
}

export const getDataByKey = async (tag: string, key: string) => {
  try {
    const table = tableForTag(tag)
    if (!table) return { status: 400, message: 'Invalid tag' }

    const { data: row, error: err } = await supabaseAdmin
      .from(table)
      .select('*')
      .eq('key', key)
      .maybeSingle()

    if (err) throw err
    if (!row) return { status: 400, message: 'Data not found' }

    const data: any = mapEntityRow(row)

    switch (tag) {
      case Tag.CLUB:
        data.reviews = await getClubReviews(key as keyof typeof AllData.Clubs)
        break
      case Tag.ORGANIZATION:
        data.reviews = await getOrganizationReviews(key as keyof typeof AllData.Organizations)
        break
      case Tag.PROGRAM:
        data.reviews = await getProgramReviews(key as keyof typeof AllData.Programs)
        break
      case Tag.GIFTED:
        data.reviews = await getGiftedReviews(key as keyof typeof AllData.Gifted)
        break
    }

    return { status: 200, message: 'Getting data by key successfully', data }
  } catch (err) {
    return { status: 500, message: 'Error while getting data by key' }
  }
}

export const handlerWrongSubmit = async (email: string, changedTag: any, changedKey: any) => {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .maybeSingle()

  const upperCaseTag = changedTag.charAt(0).toUpperCase() + changedTag.slice(1)
  const isKeyInTag = Object.keys(AllData[upperCaseTag as keyof typeof AllData]).includes(changedKey)
  if (!isKeyInTag) return { status: 400, message: 'Key and Tag mismatch' }

  if (!user) return { status: 404, message: 'User not found' }
  if (user.key === changedKey) return { status: 400, message: 'Key is the same' }

  const oldTable = tableForTag(user.tag)
  const newTable = tableForTag(changedTag)
  if (!newTable) return { status: 400, message: 'Invalid tag' }

  try {
    if (oldTable && user.key) {
      const { error: resetErr } = await supabaseAdmin
        .from(oldTable)
        .update({ email: '', updated_by: '' })
        .eq('key', user.key)
      if (resetErr) throw resetErr
    }

    const { error: assignErr } = await supabaseAdmin
      .from(newTable)
      .update({ email, updated_by: email })
      .eq('key', changedKey)
    if (assignErr) throw assignErr

    const { error: userErr } = await supabaseAdmin
      .from('users')
      .update({ key: changedKey, tag: changedTag })
      .eq('email', email)
    if (userErr) throw userErr

    return {
      status: 200,
      message: `Change user ${email} to ${changedTag} and ${changedKey} successfully`,
    }
  } catch (err) {
    return { status: 500, message: 'Error while handling wrong submit' }
  }
}

const exportEntityData = async (
  entityType: 'organizations' | 'gifted' | 'clubs' | 'programs',
  getReviewsFn: Function,
) => {
  const { data: rows, error: err } = await supabaseAdmin.from(entityType).select('*')
  if (err) throw err

  return Promise.all(
    (rows ?? []).map(async (raw: any) => {
      const item = mapEntityRow(raw)
      const reviewsData = await getReviewsFn(item.key as any)

      const filteredReviews =
        reviewsData.data?.map((review: any) => ({
          count: review.count,
          profile: review.profile,
          nick: review.nick,
          gen: review.gen,
          contact: review.contact,
          content: review.content,
        })) ?? []

      const {
        updatedAt,
        updatedBy,
        createdAt,
        error,
        isAdmin,
        status,
        id,
        email,
        ...filteredItem
      } = item

      return {
        ...filteredItem,
        reviews: filteredReviews,
      }
    }),
  )
}

export const mapAllData = async () => {
  const exportDir = path.join(process.cwd(), 'exports/_maps')
  const imageDir = path.join(process.cwd(), 'exports/assets/all-images')
  const outputFile = path.join(exportDir, 'mapData.json')

  await fs.mkdir(imageDir, { recursive: true })
  await fs.mkdir(exportDir, { recursive: true })

  const mapData: any[] = []

  const entities = [
    { type: 'organizations' as const, getReviews: getOrganizationReviews },
    { type: 'clubs' as const, getReviews: getClubReviews },
    { type: 'gifted' as const, getReviews: getGiftedReviews },
    { type: 'programs' as const, getReviews: getProgramReviews },
  ]

  for (const entity of entities) {
    const { data: rows } = await supabaseAdmin.from(entity.type).select('*')

    for (const raw of rows ?? []) {
      const item = mapEntityRow(raw)
      const {
        id,
        updatedAt,
        updatedBy,
        createdAt,
        error,
        isAdmin,
        status,
        email,
        captureimg1,
        captureimg2,
        captureimg3,
        descimg1,
        descimg2,
        descimg3,
        ig,
        fb,
        others,
        ...filteredItem
      } = item

      if (item.logo) {
        try {
          const logoPath = path.join(imageDir, `${filteredItem.key}-logo.png`)
          const response = await axios({
            method: 'GET',
            url: item.logo,
            responseType: 'arraybuffer',
            headers: { 'User-Agent': 'Mozilla/5.0' },
          })
          await fs.writeFile(logoPath, response.data)
          filteredItem.logo = `/assets/all-images/${filteredItem.key}-logo.png`
        } catch (downloadErr) {
          console.error(`Error downloading logo for ${filteredItem.key}:`, downloadErr)
        }
      }

      const images = [captureimg1, captureimg2, captureimg3]
      const captureimages = await Promise.all(
        images.map(async (img, index) => {
          if (!img) return null
          try {
            const imgPath = path.join(imageDir, `${filteredItem.key}-${index + 1}.png`)
            const response = await axios({
              method: 'GET',
              url: img,
              responseType: 'arraybuffer',
              headers: { 'User-Agent': 'Mozilla/5.0' },
            })
            await fs.writeFile(imgPath, response.data)
            return {
              url: `/assets/all-images/${filteredItem.key}-${index + 1}.png`,
              description: item[`descimg${index + 1}`],
            }
          } catch (downloadErr) {
            console.error(`Error downloading image for ${filteredItem.key}:`, downloadErr)
            return null
          }
        }),
      )

      const reviews = (await entity.getReviews(filteredItem.key as never)).data || []
      const filteredReviews = await Promise.all(
        reviews.map(
          async (
            { key, createdAt: _c, updatedAt: _u, updatedBy: _ub, profile, ...rest }: any,
            index: number,
          ) => {
            if (!profile) return null
            try {
              const imgPath = path.join(imageDir, `profile-${key}-${index + 1}.png`)
              const response = await axios({
                method: 'GET',
                url: profile,
                responseType: 'arraybuffer',
                headers: { 'User-Agent': 'Mozilla/5.0' },
              })
              await fs.writeFile(imgPath, response.data)
              return {
                profile: `/assets/all-images/profile-${key}-${index + 1}.png`,
                ...rest,
              }
            } catch (downloadErr) {
              console.error(`Error downloading profile for ${key}:`, downloadErr)
              return null
            }
          },
        ),
      )

      mapData.push({
        type: entity.type,
        ...filteredItem,
        images: captureimages.filter(Boolean),
        reviews: filteredReviews.filter(Boolean),
        contacts: {
          ig,
          fb,
          others,
        },
      })
    }

    await fs.writeFile(outputFile, JSON.stringify(mapData, null, 2))
  }

  return mapData
}

export const exportAllData = async () => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const exportDir = path.join(process.cwd(), 'exports')
    await fs.mkdir(exportDir, { recursive: true })

    const exports = await Promise.all([
      exportEntityData('organizations', getOrganizationReviews),
      exportEntityData('gifted', getGiftedReviews),
      exportEntityData('clubs', getClubReviews),
      exportEntityData('programs', getProgramReviews),
    ])

    const fileNames = ['organizations', 'gifted', 'clubs', 'programs']
    await Promise.all(
      exports.map(async (data: any, index: number) => {
        const filename = `${fileNames[index]}-${timestamp}.json`
        const filePath = path.join(exportDir, filename)
        await fs.writeFile(filePath, JSON.stringify(data, null, 2))
      }),
    )

    return {
      status: 200,
      message: `Data exported successfully for all entities at ${timestamp}`,
    }
  } catch (err) {
    console.error('Error exporting data:', err)
    return { status: 500, message: 'Error while exporting data' }
  }
}

export const notSendInfo = async () => {
  const [clubsRes, orgRes, programsRes, giftedRes] = await Promise.all([
    supabaseAdmin.from('clubs').select('key, thainame').eq('status', ''),
    supabaseAdmin.from('organizations').select('key, thainame').eq('status', ''),
    supabaseAdmin.from('programs').select('key, thainame').eq('status', ''),
    supabaseAdmin.from('gifted').select('key, thainame').eq('status', ''),
  ])

  const workbook = new Workbook()

  const sheets = {
    ชมรม: clubsRes.data ?? [],
    องค์กร: orgRes.data ?? [],
    สายการเรียน: programsRes.data ?? [],
    'โครงการพัฒนาฯ': giftedRes.data ?? [],
  }

  for (const [sheetName, data] of Object.entries(sheets)) {
    const worksheet = workbook.addWorksheet(sheetName)

    worksheet.columns = [
      { header: 'รหัส', key: 'key', width: 15 },
      { header: 'ชื่อ', key: 'thainame', width: 30 },
    ]

    worksheet.addRows(data)
  }

  await workbook.xlsx.writeFile('not-send-info.xlsx')
  return { status: 200, message: 'Exported not-send-info.xlsx' }
}

async function clearStoragePrefix(bucket: string, prefix: string) {
  const { data: items, error: listErr } = await supabaseAdmin.storage.from(bucket).list(prefix, {
    limit: 1000,
  })
  if (listErr || !items || items.length === 0) return

  const filePaths: string[] = []
  for (const item of items) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name
    if (item.id === null) {
      await clearStoragePrefix(bucket, fullPath)
    } else {
      filePaths.push(fullPath)
    }
  }

  if (filePaths.length > 0) {
    await supabaseAdmin.storage.from(bucket).remove(filePaths)
  }
}

export const clearAllTestingData = async () => {
  try {
    // 1. Delete all reviews
    const { error: revErr } = await supabaseAdmin.from('reviews').delete().neq('key', '')
    if (revErr) throw revErr

    // 2. Reset all 4 entity tables back to clean unclaimed seeded state
    const commonReset = {
      email: '',
      status: '',
      error: '',
      members: '0',
      ig: '',
      fb: '',
      others: '',
      captureimg1: '',
      descimg1: '',
      captureimg2: '',
      descimg2: '',
      captureimg3: '',
      descimg3: '',
      updated_by: '',
    }

    const [clubRes, orgRes, progRes, giftRes, userRes] = await Promise.all([
      supabaseAdmin
        .from('clubs')
        .update({
          ...commonReset,
          activities: '',
          benefits: '',
          working: '',
          logo: '',
          club_id: null,
        })
        .neq('key', ''),
      supabaseAdmin
        .from('organizations')
        .update({
          ...commonReset,
          activities: '',
          position: '',
          working: '',
          organization_id: null,
        })
        .neq('key', ''),
      supabaseAdmin
        .from('programs')
        .update({
          ...commonReset,
          admissions: '',
          courses: '',
          interests: '',
          program_id: null,
        })
        .neq('key', ''),
      supabaseAdmin
        .from('gifted')
        .update({
          ...commonReset,
          admissions: '',
          courses: '',
          interests: '',
          gifted_id: null,
        })
        .neq('key', ''),
      supabaseAdmin.from('users').update({ tag: '', key: '' }).neq('email', ''),
    ])

    const dbErr = clubRes.error || orgRes.error || progRes.error || giftRes.error || userRes.error
    if (dbErr) throw dbErr

    // 3. Best-effort clear uploaded files in oph-media bucket
    const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'oph-media').trim()
    await clearStoragePrefix(bucket, '').catch((e) =>
      console.warn('Storage cleanup warning:', e?.message || e),
    )

    return { status: 200, message: 'All submission data, claims, reviews, and media cleared.' }
  } catch (err: any) {
    console.error('Error clearing testing data:', err)
    return { status: 500, message: err?.message || 'Error while clearing data' }
  }
}
