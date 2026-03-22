<script setup>
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { rupiahFormat } from '@/util/utils'

const props = defineProps({
  data: Object,
})

const emit = defineEmits(['handleEditOpen', 'handleDeleteOpen', 'handleEditImageOpen'])
</script>

<template>
  <Table class="w-full rounded-lg border border-gray-200">
    <TableHeader>
      <TableRow>
        <TableHead>No</TableHead>
        <TableHead>Name</TableHead>
        <TableHead>Brand</TableHead>
        <TableHead>Year</TableHead>
        <TableHead>Price</TableHead>
        <TableHead>Color</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Action</TableHead>
        <TableHead>Edit Image</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="(item, index) in props.data" :key="item.id">
        <TableCell>{{ index + 1 }}</TableCell>
        <TableCell>{{ item.name }}</TableCell>
        <TableCell>{{ item.brand }}</TableCell>
        <TableCell>{{ item.year }}</TableCell>
        <TableCell>{{ rupiahFormat(item.price) }}</TableCell>
        <TableCell>{{ item.color }}</TableCell>
        <TableCell> {{ item.status }}</TableCell>
        <TableCell class="flex gap-2">
          <!-- button edit -->
          <Button size="sm" @click="emit('handleEditOpen', item)">Edit</Button>

          <!-- button delete -->
          <Button size="sm" variant="destructive" @click="emit('handleDeleteOpen', item)"
            >Delete</Button
          >
        </TableCell>

        <!-- button edit image -->
        <TableCell>
          <Button size="sm" @click="emit('handleEditImageOpen', item)">Edit Image</Button>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
