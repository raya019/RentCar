import { useSession } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import axios from 'axios'

const instance = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL}/api/`,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

instance.interceptors.request.use(
  (config) => {
    const session = useSession()

    if (session.token) {
      config.headers.Authorization = `Bearer ${session.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

instance.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error.config
    const isAuthEndpoint =
      originalRequest?.url?.includes('auth/refreshtoken') ||
      originalRequest?.url?.includes('auth/logout') ||
      originalRequest?.url?.includes('login')

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true
      try {
        const refreshToken = useUser()
        const session = useSession()

        const newAccessToken = await refreshToken.onRefreshToken()

        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`

        session.setToken(newAccessToken)

        return instance(originalRequest)
      } catch (e) {
        const session = useSession()

        session.clearToken()

        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  },
)

export function postApi(url, reqBody) {
  return instance.post(url, reqBody)
}

export function postHeaderApi(url, reqBody) {
  return instance.post(url, reqBody, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
    },
  })
}

export function postMultiPartApi(url, reqBody) {
  return instance.post(url, reqBody, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
      'Content-Type': 'multipart/form-data',
    },
  })
}

export function getApi(url) {
  return instance.get(url)
}

export function getHeaderApi(url) {
  return instance.get(url, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
    },
  })
}

export function deleteApi(url) {
  return instance({
    method: 'delete',
    url: url,
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
    },
  })
}

export function putApi(url, reqBody) {
  return instance.put(url, reqBody, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
    },
  })
}

export function putMultiPartApi(url, reqBody) {
  return instance.put(url, reqBody, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
      'Content-Type': 'multipart/form-data',
    },
  })
}

export function patchMultiPartApi(url, reqBody) {
  return instance.patch(url, reqBody, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
      'Content-Type': 'multipart/form-data',
    },
  })
}
