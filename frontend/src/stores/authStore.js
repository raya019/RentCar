import { getHeaderApi, postApi, postHeaderApi, putApi, putMultiPartApi } from '@/util/api'
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import { useSession } from './publicStore'
import { useRouter } from 'vue-router'
import { ref } from 'vue'

export const useUser = defineStore('user', () => {
  const session = useSession()
  const router = useRouter()
  const data = ref(null)

  async function onRefreshToken() {
    try {
      const response = await postApi('auth/refreshtoken')
      if (response.status === 200) {
        data.value = response.data
      }
    } catch (error) {
      session.clearToken()

      await router.replace({ name: 'login' })
    }
  }

  async function getUserCurrent() {
    try {
      const response = await getHeaderApi(`auth/current`)
      if (response.status === 200) {
        const data = response.data.data
        data.role = data.role.toLowerCase()
        session.setUser(data)
        return data
      }
    } catch (error) {
      console.error(error)
    }
  }

  async function handleUpdate(values) {
    const { avatar, ...rest } = values
    try {
      if (avatar instanceof File && avatar.size > 0) {
        const formData = new FormData()
        formData.append('avatar', avatar)
        await putMultiPartApi(`auth/updateImage`, formData)
      }

      const response = await putApi(`auth/current`, rest)
      if (response.status === 200) {
        const data = response.data.data
        data.role = data.role.toLowerCase()
        session.setUser(data)

        console.log(session.user)

        toast.success('Profile updated successfully')
      }
    } catch (error) {
      console.log(error)

      toast.error(error.response.data.error)
    }
  }

  async function handleChangePassword(formData) {
    try {
      const response = await postHeaderApi('auth/changePassword', formData)
      if (response.status === 200) {
        toast.success(response.data.message)
      }
    } catch (error) {
      toast.error(error.response.data.error)
      console.log(error)
    }
  }

  async function onLogout() {
    try {
      const response = await postApi('auth/logout')
      if (response.status === 200) {
        data.value = response.data
        toast.success(data.value.message)
        session.clearToken()
        await router.replace({ name: 'home' })
      }
    } catch (error) {
      console.error(error)
    }
  }

  return { handleUpdate, handleChangePassword, onLogout, onRefreshToken, getUserCurrent }
})
