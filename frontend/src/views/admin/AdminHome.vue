<script setup>
import AdminFormButtonDelete from '@/components/AdminFormButtonDelete.vue'
import AdminFormButtonEdit from '@/components/AdminFormButtonEdit.vue'
import AdminFormButtonEditImage from '@/components/AdminFormButtonEditImage.vue'
import TableAdmin from '@/components/TableAdmin.vue'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { useAdmin } from '@/stores/adminStore'
import { useCarPagination } from '@/stores/publicStore'
import { ref, watch } from 'vue'
import { toast } from 'vue-sonner'

const admin = useAdmin()
const openEdit = ref(false)
const openDelete = ref(false)
const openEditImage = ref(false)
const selectedValue = ref(null)
const car = useCarPagination()

function editOpen(data) {
  selectedValue.value = data
  openEdit.value = true
}

function deleteOpen(data) {
  selectedValue.value = data
  openDelete.value = true
}

function editImageOpen(data) {
  selectedValue.value = data
  openEditImage.value = true
}

watch(
  () => car.page,
  async () => {
    await car.get(4)
  },
)

const onSubmitEditCar = async (id, values) => {
  await admin.onEditCar(id, values)
  openEdit.value = false
}

const onDeleteCar = async () => {
  await admin.onDeleteCar(selectedValue.value.id)
  openDelete.value = false
}

const onSubmitEditImage = async (id, values) => {
  const formData = new FormData()

  if (values.thumbnail instanceof File) {
    formData.append('thumbnail', values.thumbnail)
  }

  const imageIds = []

  values.car_image.forEach((img) => {
    if (img.image instanceof File) {
      imageIds.push(img.id)
      formData.append('new_image', img.image)
    }
  })

  if (imageIds.length) {
    formData.append('image_id', JSON.stringify(imageIds))
  }

  if (!formData.has('thumbnail') && (!formData.has('new_image') || !formData.has('image_id'))) {
    toast.info('Nothing changed')
    return
  }

  console.log(id)

  await admin.onEditCarImage(id, formData)

  openEditImage.value = false
}
</script>

<template>
  <div class="p-4">
    <h1 class="mb-4 text-2xl font-bold">Car List</h1>
    <TableAdmin
      :data="car.data"
      @handle-delete-open="deleteOpen"
      @handle-edit-open="editOpen"
      @handle-edit-image-open="editImageOpen"
    />

    <AdminFormButtonEdit
      v-model:open="openEdit"
      :item="selectedValue"
      @handle-edit-car="onSubmitEditCar"
    />

    <AdminFormButtonDelete v-model:open="openDelete" @handle-delete-car="onDeleteCar" />

    <AdminFormButtonEditImage
      v-model:open="openEditImage"
      :item="selectedValue"
      @handle-submit-edit-image="onSubmitEditImage"
    />
    <div class="mt-6 flex justify-center">
      <Pagination
        v-slot="{ page }"
        v-if="car.pagination"
        :items-per-page="car.pagination.per_page"
        :total="car.pagination.total_data"
        @update:page="(page) => (car.page = page)"
      >
        <PaginationContent v-slot="{ items }">
          <PaginationPrevious />
          <template v-for="(item, index) in items" :key="index">
            <PaginationItem
              v-if="item.type === 'page'"
              :value="item.value"
              :is-active="item.value === page"
            >
              {{ item.value }}
            </PaginationItem>
          </template>
          <PaginationEllipsis :index="4" />
          <PaginationNext />
        </PaginationContent>
      </Pagination>
    </div>
  </div>
</template>
