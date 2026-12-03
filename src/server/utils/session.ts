import { cache } from 'react'

import { createSupabaseServerClient } from '@/libs/supabase/server'
import { supabaseAdmin } from '@/libs/supabase/admin'

export const checkSession = cache(async (headers?: Headers) => {
  try {
    const authHeader = headers?.get('authorization') || headers?.get('Authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim()
      if (token) {
        const { data, error } = await supabaseAdmin.auth.getUser(token)
        if (!error && data.user) {
          return { success: true, data: { user: data.user } }
        }
      }
    }

    const supabase = createSupabaseServerClient()
    const { data, error } = await supabase.auth.getUser()

    if (error || !data.user) {
      return { success: false, data: { user: null }, error: 'Unauthorized' }
    }

    return { success: true, data: { user: data.user } }
  } catch (err) {
    console.error('checkSession error:', err)
    return { success: false, data: { user: null }, error: 'Internal Server Error' }
  }
})
