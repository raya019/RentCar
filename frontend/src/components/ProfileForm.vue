<script setup>
import FormInput from '@/components/FormInput.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LINK, onInvalidSubmit, userFields } from '@/util/utils'
import { updateUser } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { Upload } from 'lucide-vue-next'
import { useForm } from 'vee-validate'
import FormLabel from './ui/form/FormLabel.vue'
import { watch } from 'vue'

const props = defineProps({
  auth: Object,
})

const url = (avatar) => {
  return URL.createObjectURL(avatar)
}

const checkAvatar = (avatar) => {
  return avatar && avatar instanceof File && avatar.size > 0
}

const emit = defineEmits(['handleUpdateUser'])

const { handleSubmit, setFieldValue } = useForm({
  validationSchema: toTypedSchema(updateUser),
  initialValues: {
    name: props.auth?.name,
    email: props.auth?.email,
    phone_number: props.auth?.phone_number,
    address: props.auth?.address,
    avatar: props.auth?.avatar,
  },
})

watch(
  () => props.auth,
  (newAuth) => {
    if (newAuth) {
      setFieldValue('name', newAuth.name)
      setFieldValue('email', newAuth.email)
      setFieldValue('phone_number', newAuth.phone_number)
      setFieldValue('address', newAuth.address)
      setFieldValue('avatar', newAuth.avatar)
    }
  },
  { immediate: true },
)

const submit = handleSubmit((values) => {
  emit('handleUpdateUser', values)
}, onInvalidSubmit)
</script>

<template>
  <form @submit.prevent="submit" class="flex w-full flex-col gap-y-5 pt-10 md:gap-y-10">
    <FormField name="avatar" v-slot="{ field, value }">
      <FormItem class="relative justify-center">
        <FormControl>
          <img
            v-if="checkAvatar(value)"
            :src="url(value)"
            alt="Profile"
            class="h-32 w-32 rounded-full border object-cover shadow-md"
          />
          <img
            v-else
            :src="`${LINK}/${props.auth?.avatar}`"
            alt="Profile"
            class="h-32 w-32 rounded-full border object-cover shadow-md"
          />
          <Label
            for="profileImage"
            class="bg-primary absolute top-[52%] left-[52%] translate-[52%] cursor-pointer rounded-full p-2 text-white shadow"
          >
            <Upload class="h-5 w-5" />
          </Label>

          <Input
            id="profileImage"
            type="file"
            accept="image/jpg,image/png,image/jpeg,image/webp"
            class="hidden"
            @change="(e) => field.onChange(e.target.files[0])"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-col gap-6 md:grid md:grid-cols-2">
          <FormInput
            v-for="field in userFields"
            :key="field.name"
            v-bind="field"
            :disabled-input="field.name === 'email'"
            :input-class="field.name === 'email' ? 'bg-gray-200 cursor-not-allowed' : ''"
          />
          <div class="md:col-span-2">
            <FormField name="address" v-slot="{ componentField }">
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Textarea
                    id="address"
                    name="address"
                    placeholder="Enter your address"
                    v-bind="componentField"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            </FormField>
          </div>
          <Button class="col-span-2" type="submit">Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  </form>
</template>
