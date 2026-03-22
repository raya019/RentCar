<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Clock, XCircle } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const orderId = route.query.order_id
const transactionStatus = route.query.transaction_status

const statusMap = {
  settlement: {
    title: 'Payment Successful',
    message: 'Your payment has been successfully processed.',
    icon: CheckCircle,
    color: 'text-green-600',
  },
  capture: {
    title: 'Payment Successful',
    message: 'Your payment has been successfully processed.',
    icon: CheckCircle,
    color: 'text-green-600',
  },
  pending: {
    title: 'Waiting for Payment',
    message: 'Please complete your payment.',
    icon: Clock,
    color: 'text-yellow-500',
  },
  cancel: {
    title: 'Payment Canceled',
    message: 'Your payment was canceled.',
    icon: XCircle,
    color: 'text-red-600',
  },
  expire: {
    title: 'Payment Expired',
    message: 'The payment time has expired.',
    icon: XCircle,
    color: 'text-red-600',
  },
  deny: {
    title: 'Payment Failed',
    message: 'Your payment was denied.',
    icon: XCircle,
    color: 'text-red-600',
  },
}

const statusData = computed(() => {
  return (
    statusMap[transactionStatus] ?? {
      title: 'Unknown Status',
      message: 'Unable to determine payment status.',
      icon: XCircle,
      color: 'text-gray-500',
    }
  )
})
</script>

<template>
  <div class="bg-muted flex min-h-screen items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader class="text-center">
        <component :is="statusData.icon" class="mx-auto h-14 w-14" :class="statusData.color" />
        <CardTitle class="mt-4">
          {{ statusData.title }}
        </CardTitle>
      </CardHeader>

      <CardContent class="space-y-4 text-center">
        <p class="text-muted-foreground text-sm">
          {{ statusData.message }}
        </p>

        <div class="text-muted-foreground text-xs">
          <p>Order ID:</p>
          <p class="font-mono break-all">{{ orderId }}</p>
        </div>

        <div class="flex justify-center gap-2 pt-4">
          <Button variant="outline" @click="router.push({ name: 'home' })"> Back to Home </Button>
          <!-- <Button @click="router.push('/history')"> View History </Button> -->
        </div>
      </CardContent>
    </Card>
  </div>
</template>
