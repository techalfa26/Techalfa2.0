const configuredBaseUrl = (import.meta.env?.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE_URL = configuredBaseUrl.replace(/\/api$/i, '')
const DEFAULT_TIMEOUT = 18_000
const RETRY_DELAYS = [2_000, 5_000]
export const API_UNAVAILABLE_EVENT = 'techalfa:api-unavailable'

export class ApiError extends Error {
  constructor(message, { status = 0, fields = [], networkUnavailable = status === 0 } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
    this.networkUnavailable = networkUnavailable
  }
}

function isRetryable(error) {
  return error.networkUnavailable
}

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds))
}

function notifyUnavailable(error, retryAction) {
  if (typeof window === 'undefined' || typeof retryAction !== 'function') return
  window.dispatchEvent(new CustomEvent(API_UNAVAILABLE_EVENT, {
    detail:{ error, retryAction },
  }))
}

function toApiError(error) {
  if (error instanceof ApiError) return error
  if (error?.name === 'AbortError') return new ApiError('The server took too long to respond.')
  return new ApiError('The server could not be reached.')
}

export async function apiRequest(path, {
  method = 'GET',
  body,
  headers = {},
  timeout = DEFAULT_TIMEOUT,
  responseType = 'json',
  retryAction,
} = {}) {
  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt += 1) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers:{
          ...(body === undefined ? {} : { 'Content-Type':'application/json' }),
          ...headers,
        },
        body:body === undefined ? undefined : JSON.stringify(body),
        signal:controller.signal,
      })
      let result
      if (response.ok && responseType === 'blob') {
        result = await response.blob()
      } else if (response.status === 204) {
        result = {}
      } else {
        try {
          result = await response.json()
        } catch (error) {
          if (error.name === 'AbortError') throw error
          if (response.ok) {
            throw new ApiError('The server returned an invalid response.', {
              status:response.status,
              networkUnavailable:false,
            })
          }
          result = {
            error:[502, 504].includes(response.status)
              ? `The API proxy could not reach the backend (HTTP ${response.status}). Check that the API service is running and the proxy target matches its port.`
              : response.status >= 500
                ? `The API service returned HTTP ${response.status}. Check the backend logs for details.`
                : `The API returned an unreadable error response (HTTP ${response.status}).`,
          }
        }
      }

      if (!response.ok) {
        throw new ApiError(result.error || `Request failed (${response.status}).`, {
          status:response.status,
          fields:Array.isArray(result.fields) ? result.fields : [],
          networkUnavailable:[502, 504].includes(response.status),
        })
      }

      return result
    } catch (requestError) {
      const error = toApiError(requestError)
      if (!isRetryable(error) || attempt === RETRY_DELAYS.length) {
        if (isRetryable(error)) notifyUnavailable(error, retryAction)
        throw error
      }
      clearTimeout(timeoutId)
      await wait(RETRY_DELAYS[attempt])
    } finally {
      clearTimeout(timeoutId)
    }
  }

  throw new ApiError('The request could not be completed.')
}

export const api = {
  get:(path, options) => apiRequest(path, options),
  post:(path, body, options) => apiRequest(path, { ...options, method:'POST', body }),
  patch:(path, body, options) => apiRequest(path, { ...options, method:'PATCH', body }),
}
