import { z } from 'zod'

export function validate(schema, data) {
  return z.parse(schema, data)
}
