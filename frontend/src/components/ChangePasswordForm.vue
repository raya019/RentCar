<script setup>
import FormInput from '@/components/FormInput.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { onInvalidSubmit, passwordFields } from '@/util/utils'
import { userChangePassword } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'

const emit = defineEmits(['handleChangePassword'])

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(userChangePassword),
})

const submit = handleSubmit((values, { resetForm }) => {
  emit('handleChangePassword', values)
  resetForm()
}, onInvalidSubmit)
</script>

<template>
  <Card>
    <CardContent>
      <div class="grid gap-4">
        <form @submit.prevent="submit">
          <div class="flex flex-col gap-y-5">
            <FormInput
              v-for="field in passwordFields"
              :key="field.name"
              :name="field.name"
              :label="field.label"
              :type="field.type"
              :placeholder="field.placeholder"
            />

            <Button class="col-span-2" type="submit">Update Password</Button>
          </div>
        </form>
      </div>
    </CardContent>
  </Card>
</template>
