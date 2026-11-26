<script setup>
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useCarPagination } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import { Home, LogOut, Menu, PlusCircle } from 'lucide-vue-next'
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const logout = useUser()
const car = useCarPagination()

async function onLogout() {
  await logout.onLogout()
}

onMounted(async () => {
  await car.get(4)
})

onUnmounted(() => {
  car.reset()
})
</script>

<template>
  <div class="flex h-full">
    <aside class="hidden w-60 flex-col gap-2 bg-gray-900 p-4 text-white md:flex">
      <h2 class="mb-6 text-xl font-bold">Admin Panel</h2>

      <!-- Home -->
      <Button variant="ghost" as-child class="w-full justify-start">
        <RouterLink :to="{ name: 'adminHome' }" class="flex w-full items-center gap-3">
          <Home class="h-5 w-5" />
          <span>Home</span>
        </RouterLink>
      </Button>

      <!-- Create Car -->
      <Button variant="ghost" as-child class="w-full justify-start">
        <RouterLink :to="{ name: 'create' }" class="flex w-full items-center gap-3">
          <PlusCircle class="h-5 w-5" />
          <span>Create Car</span>
        </RouterLink>
      </Button>

      <!-- Log Out -->
      <Button variant="ghost" class="justify-start gap-x-3" @click="onLogout">
        <LogOut class="h-5 w-5" /> Log Out
      </Button>
    </aside>

    <!-- Sidebar Mobile -->
    <div class="p-2 md:hidden">
      <Sheet>
        <SheetTrigger as-child>
          <Button variant="outline"><Menu class="h-5 w-5" /></Button>
        </SheetTrigger>
        <SheetContent side="left" class="p-4">
          <h2 class="mb-4 text-lg font-bold">Admin Panel</h2>
          <div class="flex flex-col gap-2">
            <Button variant="ghost" @click="router.push({ name: 'adminHome' })">Home</Button>
            <Button variant="ghost" @click="router.push({ name: 'create' })">Create Car</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>

    <main class="min-h-screen flex-1 bg-gray-50 p-6">
      <router-view />
    </main>
  </div>
</template>
