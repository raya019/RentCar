<script setup>
import FormInput from '@/components/FormInput.vue'
import FormCard from '@/components/FormCard.vue'
import { useRegister } from '@/stores/publicStore'
import { onInvalidSubmit } from '@/util/utils'
import { register as validateRegister } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'

const register = useRegister()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(validateRegister),
})
const onSubmit = handleSubmit(async (values, { resetForm }) => {
  await register.onRegister(values)
  resetForm()
}, onInvalidSubmit)
</script>

<template>
  <FormCard @handle-submit="onSubmit" to="login" linkName="Login" name="Register">
    <FormInput name="name" label="Name" placeholder="Name" />
    <FormInput name="email" label="Email" type="email" placeholder="Email" />
    <FormInput name="password" label="Password" type="password" placeholder="*****" />
  </FormCard>
</template>
