import { supabaseAdmin } from '@/libs/supabase/admin'

export { supabaseAdmin }

export interface AppUser {
  id: string
  tag: string
  key: string
  email: string
  name: string
  picture: string
  TUCMC: boolean
}

export function mapUserRow(row: any): AppUser | null {
  if (!row) return null
  return {
    id: row.id,
    tag: row.tag ?? '',
    key: row.key ?? '',
    email: row.email ?? '',
    name: row.name ?? '',
    picture: row.picture ?? '',
    TUCMC: Boolean(row.tucmc),
  }
}

export function mapEntityRow(row: any) {
  if (!row) return null
  const {
    is_admin,
    club_key,
    created_at,
    updated_at,
    updated_by,
    organization_id,
    club_id,
    program_id,
    gifted_id,
    ...rest
  } = row

  return {
    ...rest,
    ...(club_key !== undefined ? { clubKey: club_key } : {}),
    isAdmin: Boolean(is_admin),
    createdAt: created_at,
    updatedAt: updated_at,
    updatedBy: updated_by ?? '',
  }
}

export function mapReviewRow(row: any) {
  if (!row) return null
  return {
    key: row.key,
    count: row.count,
    profile: row.profile ?? '',
    nick: row.nick ?? '',
    gen: row.gen ?? '',
    contact: row.contact ?? '',
    content: row.content ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by ?? '',
  }
}
