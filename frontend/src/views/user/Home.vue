<script setup>
import Navbar from '@/components/Navbar.vue'
import { Card, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useCarPagination } from '@/stores/publicStore'
import { LINK, rupiahFormat } from '@/util/utils'
import { useInfiniteScroll } from '@vueuse/core'
import { LoaderCircle } from 'lucide-vue-next'
import { onMounted, onUnmounted, useTemplateRef } from 'vue'

const el = useTemplateRef('el')
const cars = useCarPagination()

onMounted(async () => {
  await cars.get(6)
})

useInfiniteScroll(
  el,
  () => {
    cars.getScroll()
  },
  { distance: 10, canLoadMore: () => cars.hasNext },
)

onUnmounted(() => {
  cars.reset()
})
</script>

<template>
  <Navbar />

  <div
    v-if="cars.isLoading"
    class="flex flex-wrap items-center justify-center gap-3 py-25 lg:gap-10"
  >
    <div
      v-for="n in 6"
      :key="n"
      class="h-50 w-[46%] animate-pulse rounded-lg bg-gray-200 lg:h-96 lg:w-75"
    />
  </div>

  <main v-else class="flex flex-wrap justify-center gap-3 py-25 lg:gap-10">
    <Card
      v-for="item in cars.data"
      :key="item.id"
      class="group container h-50 w-[46%] cursor-pointer gap-2 overflow-hidden bg-gray-100 py-2 hover:shadow-blue-400 lg:h-96 lg:w-75 lg:gap-6 lg:py-6"
      :class="item.status === 'RENTED' ? 'cursor-not-allowed opacity-50 hover:shadow-none' : ''"
    >
      <CardHeader
        class="w-full overflow-hidden duration-300 group-hover:scale-110"
        :class="item.status === 'RENTED' ? 'group-hover:scale-100' : ''"
      >
        <img
          class="h-20 w-full object-cover lg:h-full"
          :src="`${LINK}/${item.thumbnail}`"
          :alt="item.id"
        />
      </CardHeader>
      <CardTitle class="px-5 text-xs lg:text-xl">
        {{ item.brand }} - {{ item.name }} - {{ item.color }} - {{ item.year }}</CardTitle
      >
      <CardTitle class="px-5 text-xs lg:text-base"> {{ rupiahFormat(item.price) }} </CardTitle>
      <CardFooter>
        <RouterLink
          :to="{ name: 'detail', params: { id: item.id } }"
          class="px-2 text-xs underline hover:text-indigo-600 lg:text-base"
          :class="item.status === 'RENTED' ? 'pointer-events-none' : ''"
          >Details</RouterLink
        >
      </CardFooter>
    </Card>
  </main>

  <div ref="el" class="flex w-full justify-center py-6">
    <LoaderCircle v-if="cars.isScrollLoading" class="h-6 w-6 animate-spin text-gray-400" />
    <p v-else-if="!cars.hasNext" class="text-gray-500">No more cars</p>
  </div>
</template>
