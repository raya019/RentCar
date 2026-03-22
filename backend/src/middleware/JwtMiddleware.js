import jwt from 'jsonwebtoken'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import { prismaClient } from '../util/PrismaClient.js'

export async function authJwt(req, res, next) {
  try {
    //ambil access token dari header
    const authHeader = req.get('Authorization')

    //cek isi value apakah diawali dengan 'bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new ResponseStatusError(401, 'Unauthorized'))
    }

    //split isi value dengan spasi kemudian ambil index ke 1
    //cek atau verify value token jwt dari cookie dan expired token jwt
    //jika valid maka lanjutkan ke next
    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const { exp, jti, iat, ...data } = decoded

    const user = await prismaClient.user.findUnique({
      where: {
        email: data.email,
      },
    })

    if (!user) {
      return next(new ResponseStatusError(401, 'Unauthorized'))
    }

    const { password: _, ...userData } = user

    req.user = userData
    next()
  } catch (error) {
    return next(new ResponseStatusError(401, 'Unauthorized'))
  }
}

//cek roles
export function authRoles(role) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ResponseStatusError(401, 'Unauthorized'))
    }

    if (req.user.role !== role) {
      return next(new ResponseStatusError(403, 'Forbidden'))
    }

    next()
  }
}
