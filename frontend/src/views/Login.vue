<script setup>
import FormInput from '@/components/FormInput.vue'
import FormCard from '@/components/FormCard.vue'
import { useLogin } from '@/stores/publicStore'
import { onInvalidSubmit } from '@/util/utils'
import { login as validateLogin } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'

const login = useLogin()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(validateLogin),
})

const onSubmit = handleSubmit(async (values, { resetForm }) => {
  await login.onLogin(values)
  resetForm()
}, onInvalidSubmit)
</script>

<template>
  <FormCard @handle-submit="onSubmit" to="register" linkName="Register" name="Login">
    <FormInput name="email" label="Email" type="email" placeholder="Email" />
    <FormInput name="password" label="Password" type="password" placeholder="*****" />
  </FormCard>
</template>
