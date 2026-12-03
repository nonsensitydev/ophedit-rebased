import { AllData } from '@libs/data'
import { supabaseAdmin } from '@utils/db'
import { error } from 'elysia'

export const createEverything = async () => {
  try {
    const orgRows = Object.entries(AllData.Organizations).map(([key, thainame]) => ({
      key,
      tag: 'organizations',
      email: '',
      name: '',
      thainame,
    }))
    const { error: orgErr } = await supabaseAdmin
      .from('organizations')
      .upsert(orgRows, { onConflict: 'key', ignoreDuplicates: true })
    if (orgErr) throw orgErr

    const clubRows = Object.entries(AllData.Clubs).map(([key, thainame]) => ({
      key,
      club_key: key,
      tag: 'clubs',
      email: '',
      name: '',
      thainame,
    }))
    const { error: clubErr } = await supabaseAdmin
      .from('clubs')
      .upsert(clubRows, { onConflict: 'key', ignoreDuplicates: true })
    if (clubErr) throw clubErr

    const programRows = Object.entries(AllData.Programs).map(([key, thainame]) => ({
      key,
      tag: 'programs',
      email: '',
      name: '',
      thainame,
    }))
    const { error: progErr } = await supabaseAdmin
      .from('programs')
      .upsert(programRows, { onConflict: 'key', ignoreDuplicates: true })
    if (progErr) throw progErr

    const giftedRows = Object.entries(AllData.Gifted).map(([key, thainame]) => ({
      key,
      tag: 'gifted',
      email: '',
      name: '',
      thainame,
    }))
    const { error: giftErr } = await supabaseAdmin
      .from('gifted')
      .upsert(giftedRows, { onConflict: 'key', ignoreDuplicates: true })
    if (giftErr) throw giftErr

    return {
      Organization: orgRows.map((r) => r.thainame),
      Club: clubRows.map((r) => r.thainame),
      Program: programRows.map((r) => r.thainame),
      Gifted: giftedRows.map((r) => r.thainame),
    }
  } catch (err) {
    console.error('Error while seeding entities:', err)
    throw error(500, 'Error while creating entities')
  }
}
