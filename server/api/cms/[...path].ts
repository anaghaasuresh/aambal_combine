export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const baseURL = (config.public.baseUrl as string).replace(/\/+$/, '')
  const path = getRouterParam(event, 'path') || ''
  const query = getQuery(event)
  const method = event.method || 'GET'
  const hasBody = method !== 'GET' && method !== 'HEAD'
  const body = hasBody ? await readBody(event) : undefined

  return await $fetch(`${baseURL}/api/public/v1/${path}`, {
    method,
    query,
    ...(hasBody && {
      body,
      headers: { 'Content-Type': 'application/json' },
    }),
  })
})