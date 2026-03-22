<script setup>
import { Input } from '@/components/ui/input'
import { FormMessage, FormItem, FormControl, FormField, FormLabel } from '@/components/ui/form'
import { useField } from 'vee-validate'

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabledInput: { type: Boolean, default: false },
  inputClass: { type: String, default: '' },
  min: { type: [String, Number], default: null },
})

const { meta } = useField(props.name)
</script>

<template>
  <FormField :name="name" v-slot="{ componentField, errorMessage }">
    <FormItem>
      <FormLabel>{{ label }}</FormLabel>
      <FormControl>
        <Input
          :type="type"
          :placeholder="placeholder"
          :disabled="disabledInput"
          :class="[inputClass]"
          v-bind="componentField"
          :min="min"
        />
      </FormControl>
      <FormMessage v-if="meta.touched" />
    </FormItem>
  </FormField>
</template>
