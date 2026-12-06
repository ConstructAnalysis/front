import { useAuthStore } from '@/stores/auth'
import router from '@/router'

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

async function parseErrorMessage(response) {
  const fallback = `Ошибка сервера (${response.status})`
  try {
    const text = await response.text()
    if (!text) return fallback

    try {
      const data = JSON.parse(text)
      return (
        data.message ||
        data.error ||
        data.detail ||
        (Array.isArray(data.errors) ? data.errors.join(', ') : null) ||
        text ||
        fallback
      )
    } catch {
      return text || fallback
    }
  } catch {
    return fallback
  }
}

/**
 * Shared fetch wrapper: JSON body, auth header, 401 logout.
 */
export async function apiFetch(url, options = {}) {
  const auth = useAuthStore()
  const {
    auth: useAuthHeader = true,
    headers: customHeaders,
    body: rawBody,
    ...fetchOptions
  } = options

  const headers = {
    Accept: 'application/json',
    ...(customHeaders || {}),
  }

  if (rawBody != null && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (useAuthHeader !== false) {
    const authHeader = auth.getAuthHeader()
    if (authHeader) {
      headers.Authorization = authHeader
    }
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body:
      rawBody != null && typeof rawBody !== 'string'
        ? JSON.stringify(rawBody)
        : rawBody,
  })

  if (response.status === 401) {
    // Do not treat failed login/register as an expired session
    if (useAuthHeader !== false && auth.isAuthenticated) {
      auth.logout()
      if (router.currentRoute.value.path !== '/login') {
        router.push({ path: '/login', query: { reason: 'session' } })
      }
      throw new ApiError('Сессия истекла. Войдите снова.', 401)
    }

    const message = await parseErrorMessage(response)
    throw new ApiError(message || 'Неверный логин или пароль', 401)
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response)
    throw new ApiError(message, response.status)
  }

  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

/**
 * Poll a results endpoint until COMPLETED / ERROR / timeout.
 * Returns { promise, cancel } so UI can stop polling.
 */
export function pollUntilDone({
  url,
  intervalMs = 2000,
  maxAttempts = 60,
  onStatus,
}) {
  let attempts = 0
  let timerId = null
  let cancelled = false

  const promise = new Promise((resolve, reject) => {
    const tick = async () => {
      if (cancelled) {
        reject(new Error('Опрос отменён'))
        return
      }

      attempts += 1
      if (attempts > maxAttempts) {
        reject(
          new Error(
            `Превышено время ожидания (${Math.round((maxAttempts * intervalMs) / 1000)} сек). Попробуйте снова.`
          )
        )
        return
      }

      try {
        const data = await apiFetch(url, { method: 'GET' })
        const status = data?.status

        if (typeof onStatus === 'function') {
          onStatus(status, data, attempts)
        }

        if (status === 'COMPLETED') {
          resolve(data)
          return
        }

        if (status === 'ERROR' || status === 'FAILED') {
          reject(new Error(data?.message || 'Сервер вернул ошибку при расчёте'))
          return
        }

        timerId = setTimeout(tick, intervalMs)
      } catch (error) {
        reject(error)
      }
    }

    tick()
  })

  return {
    promise,
    cancel() {
      cancelled = true
      if (timerId) clearTimeout(timerId)
    },
  }
}
