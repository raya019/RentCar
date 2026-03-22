<script setup>
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { useTheme } from './util/utils'

const mode = useTheme()
</script>

<template>
  <Toaster :toast-options="{ duration: 2000 }" position="top-center" :theme="mode" rich-colors />
  <div class="min-h-screen bg-white text-black dark:bg-neutral-950 dark:text-stone-100">
    <RouterView />
  </div>
</template>
