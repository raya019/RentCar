<script setup>
import { useSession } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import { LINK, useTheme } from '@/util/utils'
import { onClickOutside, useWindowScroll } from '@vueuse/core'
import { ChevronDown, History, LogOut, Moon, Sun, User } from 'lucide-vue-next'
import { ref, useTemplateRef } from 'vue'
import { Button } from './ui/button'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from './ui/navigation-menu'
import Switch from './ui/switch/Switch.vue'

const { y } = useWindowScroll()
const session = useSession()
const logout = useUser()
const dropdownRef = useTemplateRef('dropDownRef')
const mode = useTheme()
const showDropdown = ref(false)

function toggleDropdown() {
  showDropdown.value = !showDropdown.value
}
function closeDropdown() {
  showDropdown.value = false
}

function toggleTheme() {
  mode.value = mode.value === 'dark' ? 'light' : 'dark'
}

async function onLogout() {
  await logout.onLogout()
  closeDropdown()
}

onClickOutside(dropdownRef, () => {
  closeDropdown()
})
</script>

<template>
  <nav
    class="fixed z-50 w-full border-b px-5 dark:border-stone-200"
    :class="y > 0 ? 'backdrop-blur-sm' : ''"
  >
    <div class="container mx-auto">
      <div class="flex h-16 items-center justify-between">
        <RouterLink :to="{ name: 'home' }" class="text-lg font-bold">SEWAMOBIL</RouterLink>

        <NavigationMenu v-if="!session.isAuth">
          <NavigationMenuList class="lg:gap-x-5">
            <NavigationMenuItem>
              <NavigationMenuLink as-child>
                <div class="flex flex-row items-center gap-x-3">
                  <Sun v-if="mode === 'light'" class="f mr-2 h-4 w-4" />
                  <Moon v-else class="mr-2 h-4 w-4" />
                  <Switch @update:model-value="toggleTheme" />
                </div>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink as-child>
                <Button size="sm" as-child>
                  <RouterLink :to="{ name: 'login' }">Login</RouterLink>
                </Button>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div v-else class="relative ml-auto flex items-center" ref="dropDownRef">
          <Button @click="toggleDropdown" variant="ghost" size="lg">
            <img
              :src="`${LINK}/${session.user.avatar}`"
              alt="Avatar"
              class="h-8 w-8 rounded-full"
            />
            <ChevronDown class="h-4 w-4" />
          </Button>

          <div
            v-if="showDropdown"
            class="absolute top-10 right-0 mt-2 w-48 rounded-md border-2 bg-white shadow-lg dark:bg-gray-900"
          >
            <div class="px-4 py-2 text-sm font-semibold">My Account</div>
            <hr class="my-1" />

            <Button as-child variant="ghost">
              <RouterLink
                :to="{ name: 'profile' }"
                @click="closeDropdown"
                class="w-full justify-start"
              >
                <User class="mr-2 h-4 w-4" /> Profile
              </RouterLink>
            </Button>

            <Button as-child variant="ghost">
              <RouterLink
                :to="{ name: 'history' }"
                @click="closeDropdown"
                class="w-full justify-start"
              >
                <History class="mr-2 h-4 w-4" /> History
              </RouterLink>
            </Button>

            <Button @click="toggleTheme" class="w-full justify-start" variant="ghost">
              <Sun v-if="mode === 'dark'" class="mr-2 h-4 w-4" />
              <Moon v-else class="mr-2 h-4 w-4" />
              {{ mode === 'dark' ? 'Light Mode' : 'Dark Mode' }}
            </Button>

            <Button class="w-full justify-start" variant="ghost" @click="onLogout">
              <LogOut class="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
