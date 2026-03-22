<script setup>
import { onMounted, ref, useTemplateRef } from 'vue'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Navbar from '@/components/Navbar.vue'
import { useHistoryPayment } from '@/stores/userStore'
import { LINK, rupiahFormat } from '@/util/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { useInfiniteScroll } from '@vueuse/core'
import { LoaderCircle } from 'lucide-vue-next'

const search = ref('')
const selectedStatus = ref('ALL')
const selectedItem = ref(null)
const openDetail = ref(false)
const history = useHistoryPayment()
const el = useTemplateRef('el')

useInfiniteScroll(
  el,
  () => {
    history.getScroll()
  },
  { distance: 10, canLoadMore: () => history.pagination?.has_next },
)

onMounted(async () => {
  await history.getHistory()
})

function showDetail(item) {
  selectedItem.value = item
  openDetail.value = true
}
</script>

<template>
  <Navbar />
  <section class="py-20">
    <div class="container mx-auto space-y-6 px-4 py-8">
      <template v-if="history.isLoading">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Skeleton class="h-10 w-full sm:w-64" />

          <div class="flex flex-col gap-3 sm:flex-row">
            <Skeleton class="h-10 w-full sm:w-64" />
            <Skeleton class="h-10 w-full sm:w-44" />
          </div>
        </div>
        <Card v-for="n in 5" :key="n" class="transition">
          <div class="flex flex-col gap-4 p-4 sm:flex-row">
            <!-- Image skeleton -->
            <Skeleton class="h-48 w-full rounded-xl sm:h-20 sm:w-28" />

            <!-- Content skeleton -->
            <div class="flex-1 space-y-3">
              <div class="flex items-start justify-between">
                <div class="space-y-2">
                  <Skeleton class="h-5 w-40" />
                  <Skeleton class="h-4 w-32" />
                </div>

                <Skeleton class="h-6 w-20 rounded-full" />
              </div>

              <div class="flex flex-col gap-2 sm:flex-row sm:justify-between">
                <Skeleton class="h-4 w-40" />
                <Skeleton class="h-4 w-24" />
              </div>
            </div>
          </div>
        </Card>
      </template>

      <template v-else>
        <!-- Header -->
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 class="text-2xl font-bold">My Car Rental History</h1>
          <div class="flex flex-col gap-3 sm:flex-row">
            <Input v-model="search" placeholder="Search by car name..." class="w-full sm:w-64" />
            <Select v-model="selectedStatus">
              <SelectTrigger class="w-full sm:w-44">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="ONGOING">Ongoing</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- List -->
        <div class="grid gap-4">
          <Card
            v-for="item in history.data"
            :key="item.id"
            class="cursor-pointer transition hover:shadow-lg"
            @click="showDetail(item)"
          >
            <div class="flex flex-col gap-4 p-4 sm:flex-row">
              <img
                :src="`${LINK}/${item.thumbnail}`"
                alt="car"
                class="h-48 w-full rounded-xl object-cover sm:h-20 sm:w-28"
              />

              <div class="flex-1 space-y-2">
                <div class="flex items-start justify-between">
                  <div>
                    <h3 class="text-lg font-semibold">
                      {{ item.car_name }}
                    </h3>
                    <p class="text-muted-foreground text-sm">Order ID: {{ item.order_id }}</p>
                  </div>

                  <Badge
                    :variant="
                      item.status === 'COMPLETED'
                        ? 'default'
                        : item.status === 'ONGOING'
                          ? 'secondary'
                          : 'destructive'
                    "
                  >
                    {{ item.status }}
                  </Badge>
                </div>

                <div
                  class="text-muted-foreground flex flex-col gap-1 text-sm sm:flex-row sm:justify-between"
                >
                  <div>{{ item.start_date }} → {{ item.end_date }}</div>
                  <div class="text-foreground font-medium">
                    {{ rupiahFormat(item.total_price) }}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div ref="el" class="flex w-full justify-center py-6">
          <LoaderCircle v-if="history.isLoading" class="h-6 w-6 animate-spin text-gray-400" />
          <p v-else-if="!history.pagination?.has_next" class="text-gray-500">No more cars</p>
        </div>

        <Dialog v-model:open="openDetail">
          <DialogContent class="max-w-lg">
            <DialogHeader> <DialogTitle>Order Detail</DialogTitle> </DialogHeader>
            <div v-if="selectedItem" class="space-y-4 text-sm">
              <img
                :src="`${LINK}/${selectedItem.thumbnail}`"
                alt="car"
                class="h-48 w-full rounded-xl object-cover"
              />
              <div><strong>Order ID:</strong> {{ selectedItem.order_id }}</div>
              <div><strong>Car:</strong> {{ selectedItem.car_name }}</div>
              <div>
                <strong>Rental Period:</strong> {{ selectedItem.start_date }} →
                {{ selectedItem.end_date }}
              </div>
              <div><strong>Total Price:</strong> {{ rupiahFormat(selectedItem.total_price) }}</div>
              <div><strong>Order Status:</strong> {{ selectedItem.status }}</div>
              <div><strong>Payment Status:</strong> {{ selectedItem.payment_status }}</div>
              <div><strong>Created At:</strong> {{ selectedItem.created_at }}</div>
              <div class="pt-4 text-right"><Button @click="openDetail = false">Close</Button></div>
            </div>
          </DialogContent>
        </Dialog>
      </template>
    </div>
  </section>
</template>
