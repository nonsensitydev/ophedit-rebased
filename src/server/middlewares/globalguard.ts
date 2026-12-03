import { Elysia } from 'elysia'

import { INVERSE, IS_AUTHENTICATED, IS_TUCMC, IS_USERCREATED, pipe } from './guards'

export const GlobalGuard = new Elysia()
  .onBeforeHandle(async ({ request: { headers }, path }) => {
    if (path === '/api/health') return
    if (path.includes('/api/user')) return
    if (path.includes('/api/roles/record'))
      return pipe(
        'AND',
        [IS_AUTHENTICATED, async () => await INVERSE(IS_USERCREATED, headers)],
        headers,
      )
    if (path.includes('/api/tucmc'))
      return pipe('AND', [IS_AUTHENTICATED, IS_TUCMC], headers)
    return pipe('AND', [IS_AUTHENTICATED], headers)
  })
  .as('plugin')
