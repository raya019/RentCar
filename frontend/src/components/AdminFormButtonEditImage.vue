<script setup>
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { LINK, onInvalidSubmit } from '@/util/utils'
import { updateCarImage } from '@/validation/schema'
import { toTypedSchema } from '@vee-validate/zod'
import { Upload } from 'lucide-vue-next'
import { useForm } from 'vee-validate'
import { watch } from 'vue'
import DialogForm from './DialogForm.vue'

const emit = defineEmits(['handleSubmitEditImage'])
const props = defineProps({
  item: Object,
})
const open = defineModel('open')

function checkImage(img) {
  return typeof img === 'string' ? `${LINK}/${img}` : URL.createObjectURL(img)
}

function urlImagePreview(value) {
  return URL.createObjectURL(value)
}

watch(open, (val) => {
  if (!val && !props.item) return

  const image = props.item.car_image.map((img) => {
    return {
      id: img.id,
      image_url: img.image_url,
      image: null,
    }
  })

  setValues({
    thumbnail: props.item.thumbnail,
    car_image: image,
  })
})

const { handleSubmit, setValues } = useForm({
  validationSchema: toTypedSchema(updateCarImage),
})

function onReplaceImage(event, index, value, cb) {
  const file = event.target.files?.[0]
  if (!file) return

  const newImages = [...value]
  newImages[index].image = file
  cb(newImages)
}

const submit = handleSubmit(async (values, { resetForm }) => {
  emit('handleSubmitEditImage', props.item.id, values)
  resetForm()
}, onInvalidSubmit)
</script>

<template>
  <DialogForm v-model:open="open" title="Edit Image" description="Update car image below">
    <form @submit.prevent="submit" enctype="multipart/form-data" class="flex flex-col space-y-3">
      <FormField name="thumbnail" v-slot="{ handleChange, value }">
        <FormItem>
          <FormLabel>Thumbnail</FormLabel>

          <div
            class="group relative flex h-40 w-full items-center justify-center overflow-hidden rounded-md bg-gray-100"
          >
            <input
              type="file"
              accept="image/jpg, image/png, image/jpeg, image/webp"
              class="absolute inset-0 z-30 cursor-pointer opacity-0"
              @change="handleChange"
            />

            <div
              class="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            >
              <Upload class="h-8 w-8 text-white" />
            </div>

            <img
              :src="checkImage(value)"
              :alt="props.item.id"
              class="z-10 h-full w-full object-cover transition-all duration-300 group-hover:brightness-75"
            />
          </div>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField name="car_image" v-slot="{ value, setValue }">
        <FormItem>
          <FormLabel>Car Image</FormLabel>

          <div class="grid w-full grid-cols-3 gap-3">
            <div
              v-for="(img, index) in value"
              :key="index"
              class="group relative h-32 overflow-hidden rounded-md"
            >
              <input
                type="file"
                accept="image/jpg, image/png, image/jpeg, image/webp"
                @change="(e) => onReplaceImage(e, index, value, setValue)"
                class="absolute inset-0 z-30 cursor-pointer opacity-0"
              />
              <img
                v-if="img.image"
                :src="urlImagePreview(img.image)"
                alt="Car Image"
                class="z-10 h-full w-full object-cover transition-all duration-300 group-hover:brightness-75"
              />

              <img
                v-else
                :src="`${LINK}/${img.image_url}`"
                alt="Car Image"
                class="z-10 h-full w-full object-cover transition-all duration-300 group-hover:brightness-75"
              />

              <div
                class="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              >
                <Upload class="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <FormMessage />
        </FormItem>
      </FormField>

      <DialogFooter class="py-4">
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  </DialogForm>
</template>
