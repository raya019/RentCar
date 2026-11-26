import { getHeaderApi, postHeaderApi } from '@/util/api'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePayment = defineStore('payment', () => {
  async function handlePayment(formData) {
    try {
      const response = await postHeaderApi('transaction/payment', formData)
      if (response.status === 200) {
        return response.data
      }
    } catch (error) {
      console.log(error)
    }
  }

  return { handlePayment }
})

export const useHistoryPayment = defineStore('historyPayment', () => {
  const data = ref([])
  const page = ref(1)
  const pagination = ref(null)
  const isLoading = ref(false)

  function formatDates(items) {
    return items.map((item) => ({
      ...item,
      created_at: item.created_at.split('T')[0],
      start_date: item.start_date.split('T')[0],
      end_date: item.end_date.split('T')[0],
    }))
  }

  async function getHistory() {
    try {
      isLoading.value = true
      const response = await getHeaderApi(`user/history?page=${page.value}&limit=4`)
      if (response.status === 200) {
        data.value = formatDates(response.data.data)
        pagination.value = response.data.pagination
      }
    } catch (error) {
      console.log(error)
    } finally {
      isLoading.value = false
    }
  }

  async function getScroll() {
    page.value += 1
    isLoading.value = true
    try {
      const response = await getHeaderApi(`user/history?page=${page.value}&limit=4`)
      if (response.status === 200) {
        data.value = [...data.value, ...formatDates(response.data.data)]
        pagination.value = response.data.pagination
      }
    } catch (error) {
      console.log(error)
    } finally {
      isLoading.value = false
    }
  }

  return { data, page, pagination, isLoading, getHistory, getScroll }
})
