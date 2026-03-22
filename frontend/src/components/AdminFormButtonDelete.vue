<script setup>
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import DialogForm from './DialogForm.vue'
import { DialogFooter } from '@/components/ui/dialog'

const emit = defineEmits(['handleDeleteCar'])
const open = defineModel('open')
</script>

<template>
  <DialogForm
    title="Delete Car"
    description="This action cannot be undone. This will permanently delete the data."
    v-model:open="open"
  >
    <p>Are you sure want to delete this Car?</p>
    <DialogFooter>
      <Button variant="outline" @click="open = false">No</Button>
      <Button variant="destructive" @click="emit('handleDeleteCar')"> Yes, Delete </Button>
    </DialogFooter>
  </DialogForm>
</template>
