import { z } from 'zod'

export const payment = z.object({
  start_date: z.coerce.date().nonoptional(),
  end_date: z.coerce.date(),
  total_price: z.int().nonnegative(),
  car_id: z.string().nonempty(),
  user_id: z.string().nonempty(),
})
