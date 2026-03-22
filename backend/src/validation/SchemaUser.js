import { z } from 'zod'

//route /api/admin/changePassword [POST]
const changePassword = z
  .object({
    password: z.string().min(8),
    new_password: z.string().min(8),
    confirm_password: z.string().min(8),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Password confirmation does not match',
    path: ['confirm_password'],
  })

// route /api/user/current [PUT]
const updateUser = z.object({
  name: z.string().nonempty(),
  phone_number: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

// route /api/user/updateImage [PUT]
const updateUserImage = z.string().min(10)

const getHistory = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
})

export default {
  getHistory,
  changePassword,
  updateUser,
  updateUserImage,
}
