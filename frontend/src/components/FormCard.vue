<script setup>
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardTitle } from '@/components/ui/card'

defineEmits(['handleSubmit'])
defineProps(['to', 'linkName', 'name'])
</script>

<template>
  <main class="flex h-screen items-center justify-center">
    <div class="container mx-auto">
      <form class="flex justify-center px-3" @submit.prevent="$emit('handleSubmit')">
        <Card class="h-max w-80 gap-y-8">
          <CardTitle class="px-6 text-2xl font-bold"> {{ name }} </CardTitle>
          <CardContent class="flex flex-col gap-4">
            <slot />
          </CardContent>

          <CardFooter class="flex-col items-start justify-start gap-y-5 px-6">
            <Button
              variant="secondary"
              class="cursor-pointer bg-black text-white hover:text-black"
              type="submit"
            >
              {{ name }}
            </Button>
            <RouterLink class="self-center underline hover:text-indigo-500" :to="{ name: to }">
              {{ linkName }}
            </RouterLink>
          </CardFooter>
        </Card>
      </form>
    </div>
  </main>
</template>
