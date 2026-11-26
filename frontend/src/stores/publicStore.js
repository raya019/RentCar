import { postApi, getApi } from '@/util/api'
import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

export const useSession = defineStore('session', () => {
  const token = useStorage('accessToken', null, sessionStorage)
  const user = useStorage('user', null, sessionStorage, {
    serializer: {
      read: (v) => (v ? JSON.parse(v) : null),
      write: (v) => JSON.stringify(v),
    },
  })

  function setToken(value) {
    token.value = value
  }

  function setUser(value) {
    user.value = value
  }

  function clearToken() {
    user.value = null
    token.value = null
  }

  const role = computed(() => user.value?.role || null)

  const isAuth = computed(() => token.value)

  return { setToken, setUser, clearToken, user, role, token, isAuth }
})

export const useRegister = defineStore('register', () => {
  const route = useRouter()
  const data = ref(null)

  async function onRegister(formRegister) {
    try {
      const response = await postApi('register', formRegister)

      if (response.status === 200) {
        data.value = response.data
        toast.success(data.value.message)
        await route.push({ name: 'login' })
      }
    } catch (error) {
      if (error.response?.status === 400) {
        const msg = error.response.data?.error
        toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Register failed')
      }
    }
  }

  function reset() {
    data.value = null
  }

  return { data, onRegister, reset }
})

export const useLogin = defineStore('login', () => {
  const data = ref(null)
  const router = useRouter()
  const session = useSession()

  async function onLogin(formLogin) {
    try {
      const response = await postApi('login', formLogin)
      if (response.status === 200) {
        data.value = response.data

        session.setToken(data.value.data.accessToken)
        toast.success(data.value.message)

        if (data.value.data.role === 'ADMIN') {
          router.push({ name: 'adminHome' })
        } else {
          router.push({ name: 'home' })
        }
      }
    } catch (error) {
      console.log(error)

      if (error.response?.status === 400) {
        const msg = error.response.data?.error
        toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Login failed')
      }
    }
  }

  function reset() {
    data.value = null
  }

  return { data, onLogin, reset }
})

export const useCarPagination = defineStore('carPagination', () => {
  const data = ref([])
  const hasNext = ref(null)
  const pagination = ref(null)
  const page = ref(1)
  const currentLimit = ref(6)
  const isLoading = ref(true)
  const isScrollLoading = ref(false)

  async function get(limit = currentLimit.value) {
    currentLimit.value = limit
    try {
      const response = await getApi(`getCar?page=${page.value}&limit=${limit}`)
      data.value = response.data.data
      pagination.value = response.data.pagination
      hasNext.value = response.data.pagination.has_next
      isLoading.value = false
    } catch (error) {
      console.error(error)
    } finally {
      isLoading.value = false
    }
  }

  async function getScroll() {
    isScrollLoading.value = true
    page.value += 1

    try {
      const response = await getApi(`getCar?page=${page.value}&limit=${currentLimit.value}`)
      data.value = [...data.value, ...response.data.data]

      hasNext.value = response.data.pagination.has_next
    } catch (error) {
      console.error(error)
    } finally {
      isScrollLoading.value = false
    }
  }

  function reset() {
    data.value = []
    page.value = 1
    hasNext.value = null
    isLoading.value = true
    pagination.value = null
    isScrollLoading.value = false
  }

  return { data, isScrollLoading, pagination, page, isLoading, hasNext, get, getScroll, reset }
})

export const useCarDetails = defineStore('carDetails', () => {
  const data = ref(null)
  const isLoading = ref(true)

  async function getCarDetail(idParam) {
    isLoading.value = true
    try {
      const response = await getApi(`getCarDetail/${idParam}`)
      data.value = response.data.data
    } catch (error) {
      console.error(error)
    } finally {
      isLoading.value = false
    }
  }

  return { data, getCarDetail, isLoading }
})
