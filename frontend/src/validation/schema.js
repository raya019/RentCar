import { z } from 'zod'
import { ACCEPTED_IMAGE_TYPES } from '@/util/utils.js'

export const rent = z
  .object({
    user_id: z.string().nonempty(),
    name: z.string().nonempty('Name is required'),
    email: z.string().email().nonempty('Email is required'),
    phone_number: z
      .string()
      .nonempty('Phone number is required, please update your phone number first'),
    address: z.string().nonempty('Address is required, please update your address first'),
    car_id: z.string().nonempty('Car ID is required'),
    price: z.coerce.number().int('Price must be a number'),
    startDate: z
      .string()
      .nonempty('Start-Date is required')
      .refine(
        (val) => {
          if (!val) return false
          const startObj = new Date(val)
          const now = new Date()
          now.setHours(0, 0, 0, 0)
          return startObj >= now
        },
        { message: 'Start-Date tidak boleh sebelum hari ini' },
      ),
    endDate: z
      .string()
      .nonempty('End-Date is required')
      .superRefine((value, ctx) => {
        if (ctx.path.includes('startDate') && value) {
          const startObj = new Date(ctx.parent.startDate)
          const endObj = new Date(value)
          const diffTime = endObj.getTime() - startObj.getTime()
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

          if (diffDays < 3) {
            ctx.addIssue({
              path: ['endDate'],
              code: 'custom',
              message: 'End-Date harus minimal 3 hari setelah Start-Date',
            })
          }
        }
      }),
  })
  .refine((e) => e.phone_number && e.address, {
    message: 'Phone number and Address are required, please update your profile first',
  })

export const login = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const register = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
})

export const createCar = z.object({
  name: z.string().nonempty('Name is required'),
  brand: z.string().nonempty('Brand is required'),
  year: z.coerce.number().int().nonnegative('Year must be a positive integer'),
  color: z.string().nonempty('Color is required'),
  price: z.coerce.number().int('Price must be a number'),
  license_car: z.string().nonempty().max(10, 'Max 10 chars'),
  thumbnail: z.any().refine((files) => files?.length >= 1, 'Thumbnail is required'),
  new_image: z.any().refine((files) => files?.length >= 3, 'Minimal 3 images'),
})

export const updateCar = z.object({
  name: z.string().nonempty('Name is required'),
  brand: z.string().nonempty('Brand is required'),
  year: z.coerce.number().int().nonnegative('Year must be a positive integer'),
  color: z.string().nonempty('Color is required'),
  price: z.coerce.number().int('Price must be a number'),
  license_car: z.string().nonempty().max(10, 'Max 10 chars'),
  status: z.enum(['AVAILABLE', 'RENTED']),
})

export const updateCarImage = z.object({
  thumbnail: z
    .any()
    .optional()
    .nullable()
    .refine(
      (file) => {
        if (!file || typeof file === 'string') return true

        if (file instanceof File) {
          return file.size > 0 && ACCEPTED_IMAGE_TYPES.includes(file.type)
        }

        if (file instanceof FileList && file.length > 0) {
          return Array.from(file).every((f) => ACCEPTED_IMAGE_TYPES.includes(f.type) && f.size > 0)
        }
        return false
      },
      { message: 'Thumbnail is required and must be JPG, PNG, or WEBP file' },
    ),

  car_image: z
    .array(
      z.object({
        id: z.string(),
        image_url: z.string().min(10, 'Invalid image URL'),
        image: z
          .any()
          .optional()
          .nullable()
          .refine(
            (file) => {
              if (file === null || file === undefined) return true
              if (file instanceof File) {
                return ACCEPTED_IMAGE_TYPES.includes(file.type)
              }
              return false
            },
            { message: 'Image must be a valid JPG, PNG, or WEBP file' },
          ),
      }),
    )
    .min(3, 'Minimal 3 images required'),
})

export const updateUser = z.object({
  avatar: z
    .any()
    .optional()
    .nullable()
    .refine(
      (file) => {
        if (file === undefined) return true

        if (typeof file === 'string') return true

        if (file instanceof File) {
          return file.size > 0 && ACCEPTED_IMAGE_TYPES.includes(file.type)
        }

        if (file instanceof FileList && file.length > 0) {
          return Array.from(file).every((f) => f.size > 0 && ACCEPTED_IMAGE_TYPES.includes(f.type))
        }

        return false
      },
      { message: 'Invalid avatar file (must be JPG, PNG, or WEBP)' },
    ),
  name: z.string().nonempty(),
  email: z.string().email(),
  phone_number: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

export const userChangePassword = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    new_password: z.string().min(8, 'New Password must be at least 8 characters long'),
    confirm_password: z.string().min(8, 'Confirm Password must be at least 8 characters long'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'New Password and Confirm New Password must match',
    path: ['confirm_password'],
  })
