<script setup>
import FormInput from '@/components/FormInput.vue'
import { Button } from '@/components/ui/button'
import { INSURANCE, LINK, paymentDetails, rupiahFormat } from '@/util/utils'
import { useFormValues } from 'vee-validate'
import { computed } from 'vue'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps({
  car: Object,
  endDate: String,
  isPaying: Boolean,
})

const { value } = useFormValues()

const basePrice = computed(() => {
  if (!props.car?.price) return 0
  if (!value.startDate || !value.endDate) return props.car?.price

  const startDate = new Date(value.startDate)
  const endDate = new Date(value.endDate)
  const diffDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))

  const extra = diffDays > 3 ? (diffDays - 3) * 50000 : 0

  return value.price + extra
})

const taxRent = computed(() => basePrice.value * 0.12)

const totalPriceRent = computed(() => basePrice.value + taxRent.value + INSURANCE)

const emit = defineEmits(['handlePayment'])
</script>

<template>
  <div class="order-2 flex w-full flex-col gap-y-5 lg:order-1 lg:w-1/2">
    <div class="hidden lg:flex lg:flex-col lg:gap-y-5">
      <img :src="`${LINK}/${props.car?.thumbnail}`" :alt="props.car?.id" class="w-full" />
      <h1 class="text-2xl font-bold md:text-3xl">
        {{ `${props.car?.brand} - ${props.car?.name} - ${props.car?.color} - ${props.car?.year}` }}
      </h1>
      <h6 class="text-lg font-semibold md:text-xl">
        {{ rupiahFormat(props.car?.price) }}
      </h6>
    </div>

    <div class="flex flex-col gap-2 lg:mt-10">
      <h1 class="text-lg font-bold">Payment Detail</h1>
      <div class="mt-4 flex flex-col gap-6">
        <FormInput
          name="startDate"
          label="Start-Rent"
          type="date"
          :disabled-input="true"
          input-class="bg-gray-200"
        />

        <FormInput name="endDate" :min="props.endDate" label="End-Rent" type="date" />

        <div
          v-for="({ label, icon: Icon }, i) in paymentDetails"
          :key="i"
          class="flex justify-between text-sm font-medium md:text-base"
        >
          <h1 class="flex items-center gap-2">
            <component :is="Icon" class="h-4 w-4" />
            {{ label }}
          </h1>
          <h6 :class="label === 'Total' ? 'text-xl font-semibold text-indigo-500' : ''">
            {{
              label === 'Price'
                ? rupiahFormat(basePrice)
                : label === 'Insurance'
                  ? rupiahFormat(INSURANCE)
                  : label === 'Tax 12%'
                    ? rupiahFormat(taxRent)
                    : rupiahFormat(totalPriceRent)
            }}
          </h6>
        </div>
        <Button @click="emit('handlePayment')" :disabled="props.isPaying">
          <Spinner v-if="props.isPaying" class="animate-spin" />
          {{ props.isPaying ? 'Processing Payment...' : 'Pay Now' }}
        </Button>
      </div>
    </div>
  </div>
</template>
