import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { createClient } from '@supabase/supabase-js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// Parse AllData from src/libs/data.ts without requiring a TS transpiler at runtime
const dataFile = fs.readFileSync(path.join(rootDir, 'src/libs/data.ts'), 'utf-8')
const jsBody = dataFile.replace(/export\s+const\s+AllData\s*=/, 'return ')
const AllData = new Function(jsBody)()

async function seed() {
  console.log('Seeding organizations...')
  const orgRows = Object.entries(AllData.Organizations).map(([key, thainame]) => ({
    key,
    tag: 'organizations',
    thainame,
    email: '',
    name: '',
  }))
  const { error: orgErr } = await supabase
    .from('organizations')
    .upsert(orgRows, { onConflict: 'key', ignoreDuplicates: true })
  if (orgErr) throw orgErr

  console.log('Seeding clubs...')
  const clubRows = Object.entries(AllData.Clubs).map(([key, thainame]) => ({
    key,
    club_key: key,
    tag: 'clubs',
    thainame,
    email: '',
    name: '',
  }))
  const { error: clubErr } = await supabase
    .from('clubs')
    .upsert(clubRows, { onConflict: 'key', ignoreDuplicates: true })
  if (clubErr) throw clubErr

  console.log('Seeding programs...')
  const programRows = Object.entries(AllData.Programs).map(([key, thainame]) => ({
    key,
    tag: 'programs',
    thainame,
    email: '',
    name: '',
  }))
  const { error: progErr } = await supabase
    .from('programs')
    .upsert(programRows, { onConflict: 'key', ignoreDuplicates: true })
  if (progErr) throw progErr

  console.log('Seeding gifted...')
  const giftedRows = Object.entries(AllData.Gifted).map(([key, thainame]) => ({
    key,
    tag: 'gifted',
    thainame,
    email: '',
    name: '',
  }))
  const { error: giftErr } = await supabase
    .from('gifted')
    .upsert(giftedRows, { onConflict: 'key', ignoreDuplicates: true })
  if (giftErr) throw giftErr

  console.log(
    `Seed complete: ${orgRows.length} organizations, ${clubRows.length} clubs, ${programRows.length} programs, ${giftedRows.length} gifted.`,
  )
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
