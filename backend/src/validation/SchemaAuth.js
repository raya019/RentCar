import { z } from 'zod'

//route /api/auth/register [POST]
const register = z.object({
  name: z.string().nonempty(),
  email: z.email(),
  password: z.string().min(8),
})

//route /api/auth/login [POST]
const login = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export default {
  register,
  login,
}
