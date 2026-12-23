export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const apiFetcher = async (
    type: 'single-types' | 'collection-types' | 'blogs',
    resource?: string,
    slug?: string,
    options: { query?: Record<string, any>; [key: string]: any } = {},
  ) => {
    const baseURL = (config.public.baseUrl as string).replace(/\/+$/, '')

    const liveBranch = config.public.liveBranch as string | undefined
    const currentBranch = config.public.currentBranch as string | undefined
    const isLive = !liveBranch || liveBranch === currentBranch

    let path = `${type}`
    if (type !== 'blogs' && resource) path += `/${resource}`
    if (type === 'collection-types') {
      path += slug ? `/entries/${encodeURIComponent(slug)}` : '/entries'
    } else if (type === 'blogs' && resource) {
      path += `/${encodeURIComponent(resource)}`
    }

    const mergedQuery = {
      ...(isLive && { env: 'live' }),
      locale: 'en',
      ...options.query,
    }

    const url = import.meta.server
      ? `${baseURL}/api/public/v1/${path}`
      : `/api/cms/${path}`

    return $fetch(url, { ...options, query: mergedQuery })
  }

  return { provide: { api: apiFetcher } }
})
