<script setup>
import { onInvalidSubmit } from '@/util/utils'
import { rent } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { Skeleton } from '@/components/ui/skeleton'
import { watch } from 'vue'

const props = defineProps({
  auth: Object,
  car: Object,
  startDate: String,
  endDate: String,
  loading: Boolean,
})

const emit = defineEmits(['handlePayment'])

const { handleSubmit, setFieldValue } = useForm({
  validationSchema: toTypedSchema(rent),
  validateOnMount: false,
  initialValues: {
    user_id: props.auth?.id,
    name: props.auth?.name,
    email: props.auth?.email,
    phone_number: props.auth?.phone_number,
    address: props.auth?.address,
    car_id: props.car?.id,
    price: props.car?.price,
    startDate: props.startDate,
    endDate: props.endDate,
  },
})

watch(
  () => props.car,
  (newCar) => {
    if (newCar) {
      setFieldValue('car_id', newCar.id)
      setFieldValue('price', newCar.price)
    }
  },
  { immediate: true },
)

watch(
  () => props.auth,
  (newAuth) => {
    if (newAuth) {
      setFieldValue('user_id', newAuth.id)
      setFieldValue('name', newAuth.name)
      setFieldValue('email', newAuth.email)
      setFieldValue('phone_number', newAuth.phone_number)
      setFieldValue('address', newAuth.address)
    }
  },
  { immediate: true },
)

const submit = handleSubmit(
  (values, { resetForm }) => {
    emit('handlePayment', values)
    resetForm()
  },
  async ({ errors }) => {
    onInvalidSubmit
  },
)
</script>

<template>
  <main class="py-20">
    <div class="container mx-auto px-4">
      <form @submit="submit" class="flex flex-col items-center justify-center">
        <div class="flex w-full flex-col gap-6 lg:flex-row lg:items-start lg:px-5">
          <template v-if="props.loading">
            <Skeleton class="h-[200px] w-full rounded-xl lg:h-[calc(100vh-160px)] lg:w-1/2" />

            <Skeleton class="h-[200px] w-full rounded-xl lg:h-[calc(100vh-160px)] lg:w-1/2" />
          </template>
          <slot />
        </div>
      </form>
    </div>
  </main>
</template>
