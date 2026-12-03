import { elysiaApp } from '@/server/elysia'

function buildInternalUrl(rawUrl: string): string {
  const [pathname = '', query] = rawUrl.split('?')
  const segments = pathname
    .split('/')
    .filter((s) => s.length > 0)
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)))

  const normalizedPath = `/api/${segments.join('/')}`
  return `http://internal${normalizedPath}${query ? `?${query}` : ''}`
}

export default async function apiFunction(method: string, url: string, body?: any) {
  const upperMethod = method.toUpperCase()
  const headers = new Headers()

  let requestBody: BodyInit | undefined
  if (upperMethod !== 'GET' && upperMethod !== 'HEAD' && body !== undefined) {
    if (body instanceof FormData) {
      requestBody = body
    } else {
      headers.set('Content-Type', 'application/json')
      requestBody = JSON.stringify(body)
    }
  }

  try {
    const request = new Request(buildInternalUrl(url), {
      method: upperMethod,
      headers,
      body: requestBody,
    })

    const response = await elysiaApp.handle(request)
    const contentType = response.headers.get('content-type') || ''
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text()

    return {
      status: response.status,
      data,
    }
  } catch (error: any) {
    return {
      status: error?.status ?? 500,
      data: error?.message ?? 'Internal Server Error',
    }
  }
}
