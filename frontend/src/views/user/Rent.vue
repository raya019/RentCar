<script setup>
import FormRent from '@/components/FormRent.vue'
import Navbar from '@/components/Navbar.vue'
import RentBookingDetail from '@/components/RentBookingDetail.vue'
import RentPaymentDetail from '@/components/RentPaymentDetail.vue'
import { useCarDetails } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import { useScriptTag } from '@vueuse/core'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { usePayment } from '@/stores/userStore'

const route = useRoute()
const router = useRouter()
const car = useCarDetails()
const payment = usePayment()
const user = useUser()
const dataAuth = ref(null)

const isPaying = ref(false)

const today = new Date()
const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)

const startDate = today.toISOString().split('T')[0]
const endDate = threeDaysLater.toISOString().split('T')[0]

const { load, unload } = useScriptTag(
  'https://app.sandbox.midtrans.com/snap/snap.js',
  undefined,
  { attrs: { 'data-client-key': import.meta.env.VITE_MIDTRANS } },
  { manual: true },
)

onMounted(() => {
  load()
})

onUnmounted(() => {
  unload()
})

watch(
  () => route.params.id,
  async (id) => {
    if (id) {
      if (!id) return
      await car.getCarDetail(id)
      dataAuth.value = await user.getUserCurrent()
    }
  },
  { immediate: true },
)

const onPayment = async (values) => {
  const { name, email, phone_number, address, car_id, ...data } = values

  try {
    isPaying.value = true
    const snap = await payment.handlePayment(data)

    window.snap.pay(snap.data.token, {
      onSuccess: function (result) {
        console.log(result)

        router.push({
          name: 'payment-callback',
          query: { order_id: result.order_id, transaction_status: result.transaction_status },
        })
      },
      onPending: function (result) {
        console.log(result)
        router.push({
          name: 'payment-callback',
          query: { order_id: result.order_id, transaction_status: result.transaction_status },
        })
      },
      onError: function (result) {
        console.log(result)
        router.push({
          name: 'payment-callback',
          query: { order_id: result.order_id, transaction_status: result.transaction_status },
        })
      },
      onClose: function () {
        toast.error('Anda menutup popup tanpa menyelesaikan pembayaran')
        router.push({
          name: 'home',
        })
      },
    })
  } catch (error) {
    toast.error('Terjadi kesalahan saat memproses pembayaran')
  } finally {
    isPaying.value = false
  }
}
</script>

<template>
  <Navbar />

  <FormRent
    :auth="dataAuth"
    :car="car.data"
    :end-date="endDate"
    :start-date="startDate"
    :loading="car.isLoading"
    @handle-payment="onPayment"
  >
    <template v-if="!car.isLoading">
      <RentPaymentDetail :car="car.data" :end-date="endDate" :is-paying="isPaying" />
      <RentBookingDetail :car="car.data" />
    </template>
  </FormRent>
</template>
