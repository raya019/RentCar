<script setup>
import FormInput from '@/components/FormInput.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { fieldsCar, onInvalidSubmit } from '@/util/utils'
import { updateCar } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { watch } from 'vue'
import DialogForm from './DialogForm.vue'

const emit = defineEmits(['handleEditCar'])
const open = defineModel('open')
const props = defineProps({
  item: Object,
})

const carFields = fieldsCar.filter((item) => item.name !== 'new_image' && item.name !== 'thumbnail')

const { setValues, handleSubmit } = useForm({
  validationSchema: toTypedSchema(updateCar),
})

watch(open, (val) => {
  if (val && props.item) setValues(props.item)
})

const submit = handleSubmit((values, { resetForm }) => {
  emit('handleEditCar', props.item.id, values)
  resetForm()
  open.value = false
}, onInvalidSubmit)
</script>

<template>
  <DialogForm v-model:open="open" title="Edit Car" description="Update car information below">
    <form @submit.prevent="submit" class="flex flex-col gap-2 pe-2">
      <div class="flex max-h-70 flex-col gap-4 overflow-y-auto">
        <FormInput
          v-for="item in carFields"
          :key="item.name"
          :name="item.name"
          :label="item.label"
          :type="item.type"
          :placeholder="item.placeholder"
        />

        <FormField name="status" v-slot="{ componentField }">
          <FormItem>
            <FormLabel>Status</FormLabel>
            <FormControl>
              <Select
                :model-value="componentField.modelValue"
                @update:modelValue="componentField.onChange"
              >
                <SelectTrigger class="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="AVAILABLE">Available</SelectItem>
                    <SelectItem value="RENTED">Rented</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </div>
      <DialogFooter class="py-4">
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  </DialogForm>
</template>
