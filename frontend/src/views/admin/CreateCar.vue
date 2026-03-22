<script setup>
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useAdmin } from '@/stores/adminStore'
import { fieldsCar, onInvalidSubmit } from '@/util/utils'
import { createCar as validateCreateCar } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'

const admin = useAdmin()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(validateCreateCar),
})

const onSubmit = handleSubmit(async (values, { resetForm }) => {
  const formData = new FormData()

  Object.entries(values).forEach(([key, value]) => {
    if (value instanceof FileList) {
      for (let i = 0; i < value.length; i++) {
        formData.append(key, value[i])
      }
    } else {
      formData.append(key, value)
    }
  })

  await admin.onCreateCar(formData)
  resetForm()
}, onInvalidSubmit)
</script>

<template>
  <div class="container mx-auto">
    <h1 class="mb-10 text-2xl font-bold">Create New Car</h1>

    <form @submit="onSubmit" class="grid grid-cols-2 gap-x-4 gap-y-10">
      <FormField v-for="item in fieldsCar" :key="item.name" v-slot="{ field }" :name="item.name">
        <FormItem>
          <FormLabel>{{ item.label }}</FormLabel>
          <FormControl>
            <Input
              v-if="item.type === 'file'"
              :id="item.name"
              :name="item.name"
              :type="item.type"
              class="max-w-sm file:cursor-pointer"
              :multiple="item.name === 'new_image'"
              accept="image/jpg, image/png, image/jpeg, image/webp"
              @change="(e) => field.onChange(e.target.files)"
            />

            <Input
              v-else
              v-bind="field"
              :id="item.name"
              :name="item.name"
              :type="item.type"
              :placeholder="item.placeholder"
              class="max-w-sm"
            />
          </FormControl>

          <p v-if="item.name === 'new_image'" class="text-xs font-semibold text-red-500">
            * Max 3 Images
          </p>
          <FormMessage />
        </FormItem>
      </FormField>

      <div class="col-span-2 flex items-end justify-end">
        <Button size="lg" type="submit">Save</Button>
      </div>
    </form>
  </div>
</template>
