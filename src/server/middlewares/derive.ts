import { cache } from 'react'
import { mapEntityRow, mapUserRow, supabaseAdmin } from '@utils/db'
import { checkSession } from '@utils/session'
import { error } from 'elysia'

export const getUser = cache(async (headers?: Headers) => {
  const { data } = await checkSession(headers)
  const authUser = data?.user
  if (!authUser) return { success: false, data: null }

  const { data: dbUser } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle()

  if (dbUser) {
    return { success: true, data: mapUserRow(dbUser) }
  }

  // Fallback by email if profile was pre-created
  if (authUser.email) {
    const { data: byEmail } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', authUser.email)
      .maybeSingle()
    if (byEmail) {
      return { success: true, data: mapUserRow(byEmail) }
    }
  }

  return { success: false, data: null }
})

export const getOrganization = cache(async (name: string) => {
  const { data: organization, error: err } = await supabaseAdmin
    .from('organizations')
    .select('*')
    .eq('key', name)
    .maybeSingle()

  if (err) throw error(500, 'Internal Server Error')
  if (!organization) throw error(404, 'Organization not found')
  return { success: true, data: mapEntityRow(organization) }
})

export const getClub = cache(async (clubKey: string) => {
  const { data: club, error: err } = await supabaseAdmin
    .from('clubs')
    .select('*')
    .eq('key', clubKey)
    .maybeSingle()

  if (err) throw error(500, 'Internal Server Error')
  if (!club) throw error(404, 'Club not found')
  return { success: true, data: mapEntityRow(club) }
})

export const getProgram = cache(async (name: string) => {
  const { data: program, error: err } = await supabaseAdmin
    .from('programs')
    .select('*')
    .eq('key', name)
    .maybeSingle()

  if (err) throw error(500, 'Internal Server Error')
  if (!program) throw error(404, 'Program not found')
  return { success: true, data: mapEntityRow(program) }
})

export const getGifted = cache(async (name: string) => {
  const { data: gifted, error: err } = await supabaseAdmin
    .from('gifted')
    .select('*')
    .eq('key', name)
    .maybeSingle()

  if (err) throw error(500, 'Internal Server Error')
  if (!gifted) throw error(404, 'Gifted not found')
  return { success: true, data: mapEntityRow(gifted) }
})
