import { supabaseAdmin } from '@utils/db'
import { checkSession } from '@utils/session'
import { error } from 'elysia'

import { getUser } from './derive'

export const pipe = (
  condition: 'OR' | 'AND' = 'AND',
  guards: ((...args: any[]) => Promise<{ status: number; message: string } | true>)[],
  headers?: Headers,
) => {
  const checkInstance = async (...args: unknown[]): Promise<void> => {
    const result = await Promise.all(
      guards.map((guard) => {
        return guard(headers, ...args)
      }),
    )
    let allowed = true
    switch (condition) {
      case 'AND': {
        allowed = result.every((guard) => guard === true)
        break
      }
      case 'OR': {
        allowed = result.some((guard) => guard === true)
        break
      }
      default: {
        throw new Error('Invalid condition')
      }
    }
    if (!allowed) {
      const err = result.find((guard) => guard !== true) as { status: number; message: string }
      throw error(err.status ?? 400, err.message)
    }
  }
  return checkInstance()
}

export const INVERSE = async (arg: Function, headers: Headers) => {
  if ((await arg(headers)) === true) return { status: 400, message: `Inversing ${arg.name}` }
  else return true
}

export const IS_AUTHENTICATED = async (headers: Headers) => {
  const session = await checkSession(headers)
  if (session.success && session.data?.user) return true
  return { status: 401, message: 'Unauthorized' }
}

export const IS_TUCMC = async (headers: Headers) => {
  const user = await getUser(headers)
  if (user?.data?.TUCMC) return true
  else return { status: 403, message: 'Not TUCMC' }
}

export const IS_USERCREATED = async (headers: Headers) => {
  const user = (await getUser(headers)).data
  if (!user?.email) return { status: 401, message: 'Unauthorized' }

  const [org, club, program, gifted] = await Promise.all([
    supabaseAdmin.from('organizations').select('key').eq('email', user.email).maybeSingle(),
    supabaseAdmin.from('clubs').select('key').eq('email', user.email).maybeSingle(),
    supabaseAdmin.from('programs').select('key').eq('email', user.email).maybeSingle(),
    supabaseAdmin.from('gifted').select('key').eq('email', user.email).maybeSingle(),
  ])

  return org.data || club.data || gifted.data || program.data
    ? true
    : { status: 400, message: `User doesn't create anything yet` }
}
