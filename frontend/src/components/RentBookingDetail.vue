<script setup>
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LINK, rupiahFormat, userDetails } from '@/util/utils'
import { computed } from 'vue'
import FormInput from './FormInput.vue'

const props = defineProps({
  car: Object,
})

const carDetails = computed(() => {
  return [
    { title: 'Car Name', name: 'car_name', value: props.car?.name },
    { title: 'Brand', name: 'brand', value: props.car?.brand },
    { title: 'Color', name: 'color', value: props.car?.color },
    { title: 'Year', name: 'year', value: props.car?.year },
    { title: 'License Car', name: 'licenseCar', value: props.car?.license_car },
  ]
})
</script>

<template>
  <div class="order-1 w-full lg:order-2 lg:w-1/2">
    <Card class="w-full">
      <CardTitle class="ms-5 mb-4 text-xl font-bold">Booking Details</CardTitle>
      <CardContent>
        <div class="flex flex-col gap-10">
          <div class="flex flex-col gap-y-5 lg:hidden">
            <img :src="`${LINK}/${props.car.thumbnail}`" :alt="props.car.id" class="w-full" />
            <h1 class="text-2xl font-bold md:text-3xl">
              {{
                `${props.car.brand} - ${props.car.name} - ${props.car.color} - ${props.car.year}`
              }}
            </h1>
            <h6 class="text-lg font-semibold md:text-xl">
              {{ rupiahFormat(props.car.price) }}
            </h6>
          </div>
          <div class="flex flex-col gap-4">
            <h1 class="text-lg font-semibold">User Information</h1>
            <div class="flex flex-col gap-4">
              <template v-for="item in userDetails">
                <FormInput
                  :name="item.name"
                  :label="item.label"
                  :type="item.type"
                  disabled-input
                  input-class="bg-gray-200"
                />
              </template>
            </div>
          </div>

          <div class="flex flex-col gap-4">
            <h1 class="text-lg font-semibold">Detail Rent Car Information</h1>
            <div class="flex flex-col gap-4">
              <template v-for="detail in carDetails">
                <Label :id="detail.name">{{ detail.title }}</Label>
                <Input
                  type="text"
                  :name="detail.name"
                  v-model="detail.value"
                  disabled
                  class="bg-gray-200"
                />
              </template>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
