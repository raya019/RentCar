<script setup>
import ChangePasswordForm from '@/components/ChangePasswordForm.vue'
import Navbar from '@/components/Navbar.vue'
import ProfileForm from '@/components/ProfileForm.vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSession } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import { onMounted } from 'vue'

const session = useSession()
const user = useUser()

onMounted(async () => {
  await user.getUserCurrent()
})
const onUpdateUser = async (values) => {
  await user.handleUpdate(values)
}

const onChangePassword = async (values) => {
  await user.handleChangePassword(values)
}
</script>

<template>
  <Navbar />

  <main class="py-20">
    <div class="container mx-auto max-w-4xl p-6">
      <h1 class="mb-6 text-center text-3xl font-bold">Edit Profile</h1>

      <Tabs default-value="profile" class="w-full">
        <!-- Tabs header -->
        <TabsList class="grid w-full grid-cols-2">
          <TabsTrigger value="profile" class="text-xs md:text-sm">Edit Profile</TabsTrigger>
          <TabsTrigger value="updatePassword" class="text-xs md:text-sm"
            >Change Password</TabsTrigger
          >
        </TabsList>
        <TabsContent value="profile">
          <ProfileForm :auth="session?.user" @handle-update-user="onUpdateUser" />
        </TabsContent>

        <TabsContent value="updatePassword">
          <ChangePasswordForm @handle-change-password="onChangePassword" />
        </TabsContent>
      </Tabs>
    </div>
  </main>
</template>
