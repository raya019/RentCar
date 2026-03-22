<script setup>
import Navbar from '@/components/Navbar.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { useCarDetails } from '@/stores/publicStore'
import { LINK, rupiahFormat } from '@/util/utils'
import { watchOnce } from '@vueuse/core'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const emblaMainApi = ref()
const emblaThumbnailApi = ref()
const selectedIndex = ref(0)
const car = useCarDetails()
const route = useRoute()

function onSelect() {
  if (!emblaMainApi.value || !emblaThumbnailApi.value) return
  selectedIndex.value = emblaMainApi.value.selectedScrollSnap()
  emblaThumbnailApi.value.scrollTo(emblaMainApi.value.selectedScrollSnap())
}

function onThumbClick(index) {
  if (!emblaMainApi.value || !emblaThumbnailApi.value) return
  emblaMainApi.value.scrollTo(index)
}

watchOnce(emblaMainApi, (emblaMainApi) => {
  if (!emblaMainApi) return

  onSelect()
  emblaMainApi.on('select', onSelect)
  emblaMainApi.on('reInit', onSelect)
})

watch(
  () => route.params.id,
  async (id) => {
    if (id) {
      await car.getCarDetail(id)
    }
  },
  { immediate: true },
)
</script>

<template>
  <Navbar />

  <main class="pb-20">
    <div class="container mx-auto flex w-full flex-col lg:flex-row">
      <div class="w-full pt-25 lg:hidden">
        <Carousel
          :opts="{
            align: 'start',
            loop: true,
          }"
          class="w-full"
        >
          <CarouselContent>
            <CarouselItem
              v-for="(item, index) in car.data?.car_image || []"
              :key="index"
              class="flex items-center justify-center"
            >
              <div class="flex items-center justify-center">
                <img :src="`${LINK}/${item.image_url}`" :alt="item.id" />
              </div>
            </CarouselItem>
          </CarouselContent>
          <CarouselNext class="me-15" />
          <CarouselPrevious class="ms-15" />
        </Carousel>
      </div>

      <div class="hidden pt-25 lg:block lg:w-1/2">
        <Carousel
          class="relative left-10 w-96 lg:left-30"
          @init-api="(val) => (emblaMainApi = val)"
          :opts="{
            align: 'start',
            loop: true,
          }"
        >
          <CarouselContent>
            <CarouselItem v-for="(item, index) in car.data?.car_image || []" :key="index">
              <div class="p-1">
                <Card class="h-90">
                  <CardContent class="flex aspect-square items-center justify-center p-6">
                    <img :src="`${LINK}/${item.image_url}`" :alt="item.id" />
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>

        <Carousel
          class="relative left-30 w-96"
          @init-api="(val) => (emblaThumbnailApi = val)"
          :opts="{
            align: 'start',
            loop: true,
          }"
        >
          <CarouselContent class="ml-0 flex gap-1">
            <CarouselItem
              v-for="(item, index) in car.data?.car_image || []"
              :key="index"
              class="basis-1/4 cursor-pointer pl-0"
              @click="onThumbClick(index)"
            >
              <div class="p-1" :class="index === selectedIndex ? '' : 'opacity-50'">
                <Card class="h-25">
                  <CardContent class="flex items-center justify-center p-6">
                    <img :src="`${LINK}/${item.image_url}`" :alt="item.id" />
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          </CarouselContent>
        </Carousel>
      </div>

      <div class="w-full pt-8 text-black lg:w-1/2 lg:pt-30">
        <div class="flex flex-col gap-y-3 px-7 lg:gap-y-8">
          <h1 class="font-medium lg:text-2xl dark:text-stone-100">
            {{ car.data?.brand }} - {{ car.data?.name }} - {{ car.data?.color }} -
            {{ car.data?.year }}
          </h1>
          <h3 class="font-medium lg:text-xl dark:text-stone-100">
            {{ rupiahFormat(car.data?.price) }}
          </h3>

          <div class="flex flex-col gap-y-2">
            <h6 class="font-medium lg:text-xl dark:text-stone-100">Note :</h6>
            <ul class="list-disc text-sm lg:text-base dark:text-white [&>li]:mt-2">
              <li>Price not includes tax</li>
              <li>Price includes regular vehicle maintenance</li>
              <li>Fuel costs are the renters responsibility</li>
              <li>Minimum rental period is 3 days</li>
              <li>Listed price applies for a minimum of 3 days rental</li>
              <li>Late return fee: 10% per day of the rental price</li>
              <li>A valid drivers license (SIM A or equivalent) is required</li>
              <li>Not allowed for racing, off-road, or illegal activities</li>
              <li>Penalties apply for damage or loss of the vehicle</li>
            </ul>
          </div>
        </div>
        <Button as-child size="lg" class="mx-5 mt-8 lg:mx-0">
          <RouterLink :to="{ name: 'rent', params: { id: car.data?.id } }"
            >Create Booking</RouterLink
          >
        </Button>
      </div>
    </div>
  </main>
</template>
