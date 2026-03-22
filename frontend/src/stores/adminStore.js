import { deleteApi, patchMultiPartApi, postMultiPartApi, putApi } from '@/util/api'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { useCarPagination } from './publicStore'

export const useAdmin = defineStore('admin', () => {
  const data = ref([])
  const page = ref(1)
  const pagination = ref(null)
  const car = useCarPagination()

  async function onCreateCar(formData) {
    try {
      const response = await postMultiPartApi('admin/createCar', formData)
      if (response.status === 200) {
        car.data = [response.data.data, ...car.data]
        toast.success(response.data.message)
      }
    } catch (error) {
      if (error.status === 400) {
        toast.error(error.response.data.error)
      }
    }
  }

  async function onEditCar(idCar, formData) {
    try {
      const response = await putApi(`admin/updateCar/${idCar}`, formData)
      if (response.status === 200) {
        const update = response.data.data

        car.data = car.data.map((item) => (item.id === idCar ? update : item))

        toast.success(response.data.message)
      }
    } catch (error) {
      if (error.status === 400) {
        toast.error(error.response.data.error)
      }
    }
  }

  async function onEditCarImage(idCar, formData) {
    try {
      const response = await patchMultiPartApi(`admin/updateCarImage/${idCar}`, formData)

      if (response.status === 200) {
        const updateImage = response.data.data

        car.data = car.data.map((item) => (item.id === idCar ? updateImage : item))
        toast.success(response.data.message)
      }
    } catch (error) {
      if (error.status === 400) {
        toast.error(error.response.data.error)
      }
    }
  }

  async function onDeleteCar(idCar) {
    try {
      const response = await deleteApi(`admin/deleteCar/${idCar}`)
      if (response.status === 200) {
        car.data = car.data.filter((item) => item.id !== idCar)
        toast.success(response.data.message)
      }
    } catch (error) {
      if (error.status === 400 || error.status === 404) {
        toast.error(error.response.data.error)
      }
    }
  }

  function reset() {
    data.value = []
    pagination.value = null
  }

  return {
    data,
    pagination,
    page,
    reset,
    onCreateCar,
    onEditCar,
    onEditCarImage,
    onDeleteCar,
  }
})
