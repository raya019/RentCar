import { z } from 'zod'

//route /api/admin/createCar [POST]
const createCar = z.object({
  name: z.string().nonempty(),
  brand: z.string().nonempty(),
  year: z.coerce.number().int().nonnegative(),
  color: z.string().nonempty(),
  price: z.coerce.number().int().positive(),
  license_car: z.string().nonempty().max(10),
  thumbnail: z.string().min(10).nonempty(),
  new_image: z.array(z.string().min(10).nonempty()).min(3).max(3),
})

//route /api/admin/updateCar/:id [PUT]
const updateCar = z.object({
  name: z.string().nonempty(),
  brand: z.string().nonempty(),
  year: z.coerce.number().int().nonnegative(),
  color: z.string().nonempty(),
  price: z.coerce.number().int(),
  license_car: z.string().max(10),
  status: z.string().nonempty(),
})

//route /api/admin/updateCarImage/:id [PATCH]
const updateCarImage = z
  .object({
    thumbnail: z.string().min(10).optional(),
    new_image: z.array(z.string().min(10)).max(3).optional(),
    image_id: z.array(z.string()).max(3).optional(),
  })
  .refine(
    (d) =>
      (d.new_image && d.image_id && d.new_image.length === d.image_id.length) ||
      (!d.new_image && !d.image_id),
    {
      message: 'new_image dan image_id harus dikirim dan jumlahnya sama',
    },
  )

//route /api/admin/deleteCar/:id [DELETE]
const deleteCar = z.string().nonempty()

//route /api/getCar [GET]
const getCar = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
})

//route /api/getCarDetail/:id [GET]
const getCarDetail = z.string().nonempty()

export default {
  createCar,
  updateCar,
  updateCarImage,
  deleteCar,
  getCar,
  getCarDetail,
}
