import { useColorMode } from '@vueuse/core'
import { BookText, DollarSign, ShieldHalf, Wallet } from 'lucide-vue-next'
import { nextTick } from 'vue'

export const LINK = import.meta.env.VITE_BACKEND_URL

export const INSURANCE = 500000

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

export function rupiahFormat(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number)
}

export const fieldsCar = [
  { label: 'Brand', name: 'brand', type: 'text', placeholder: 'Car Brand' },
  { label: 'Name', name: 'name', type: 'text', placeholder: 'Car Name' },
  { label: 'Nomor Police', name: 'license_car', type: 'text', placeholder: 'L1233SAD' },
  { label: 'Color', name: 'color', type: 'text', placeholder: 'White' },
  { label: 'Year', name: 'year', type: 'number', placeholder: '2025' },
  { label: 'Price', name: 'price', type: 'number', placeholder: 'Price' },
  { label: 'Thumbnail', name: 'thumbnail', type: 'file' },
  { label: 'Car Image', name: 'new_image', type: 'file' },
]

export const userFields = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Enter your name' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
  { name: 'phone_number', label: 'Phone', type: 'tel', placeholder: 'Enter phone number' },
]

export const userDetails = [
  ...userFields,
  {
    name: 'address',
    label: 'Address',
    type: 'text',
    placeholder: 'Enter Address',
  },
]

export const passwordFields = [
  {
    name: 'password',
    label: 'Current Password',
    type: 'password',
    placeholder: 'Enter current password',
  },
  {
    name: 'new_password',
    label: 'New Password',
    type: 'password',
    placeholder: 'Enter new password',
  },
  {
    name: 'confirm_password',
    label: 'Confirm Password',
    type: 'password',
    placeholder: 'Confirm new password',
  },
]

export const paymentDetails = [
  { label: 'Price', icon: DollarSign },
  { label: 'Insurance', icon: ShieldHalf },
  { label: 'Tax 12%', icon: BookText },
  { label: 'Total', icon: Wallet },
]

export function useTheme() {
  return useColorMode({
    storageKey: 'theme',
    initialValue: 'light',
  })
}

export const onInvalidSubmit = async ({ errors }) => {
  await nextTick()
  const firstError = Object.keys(errors)[0]
  const el = document.querySelector(`[name="${firstError}"]`)
  el?.focus()
}
