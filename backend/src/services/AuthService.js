import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import { prismaClient } from '../util/PrismaClient.js'
import { validate } from '../util/Validation.js'
import schemaAuth from '../validation/SchemaAuth.js'
import { v4 as uuidv4 } from 'uuid'
import { DEAFULT_AVATAR } from '../util/MultiPart.js'

async function register(req) {
  const { name, email, password } = validate(schemaAuth.register, req.body)

  await prismaClient.$transaction(async (prisma) => {
    const emailExist = await prisma.user.findUnique({
      where: {
        email: email,
      },
    })

    if (emailExist) {
      throw new ResponseStatusError(400, 'Email Already Exist')
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    return await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'USER',
        avatar: `uploads/${DEAFULT_AVATAR}`,
      },
    })
  })
}

async function login(req, res) {
  const { email, password } = validate(schemaAuth.login, req.body)

  const { refreshToken, user, accessToken } = await prismaClient.$transaction(
    async (prisma) => {
      const user = await prisma.user.findUnique({
        where: {
          email: email,
        },
      })

      if (!user) {
        throw new ResponseStatusError(400, 'Incorrect Email or Password')
      }

      const passwordValid = await bcrypt.compare(password, user.password)

      if (!passwordValid) {
        throw new ResponseStatusError(400, 'Incorrect Email or Password')
      }

      const { password: _, ...userData } = user

      const accessTokenMs = parseInt(process.env.EXPIRED_ACCESSTOKEN, 10)
      const refreshTokenMs = parseInt(process.env.EXPIRED_REFRESHTOKEN, 10)

      const accessToken = createJwt(userData, accessTokenMs)
      const refreshToken = createJwt(userData, refreshTokenMs)

      await prisma.token.create({
        data: {
          token: refreshToken,
          is_logged_out: false,
          expired_at: new Date(Date.now() + refreshTokenMs),
          user: {
            connect: {
              id: userData.id,
            },
          },
        },
      })

      return {
        refreshToken: refreshToken,
        user: userData,
        accessToken: accessToken,
      }
    },
  )

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    maxAge: parseInt(process.env.EXPIRED_REFRESHTOKEN, 10),
  })
  req.user = user

  return {
    accessToken: accessToken,
    role: user.role,
  }
}

async function refreshToken(req, res) {
  const cookie = req.cookies['refreshToken']

  if (!cookie) {
    throw new ResponseStatusError(401, 'Unauthorized')
  }

  const payload = jwt.verify(cookie, process.env.JWT_SECRET)

  const { iat, exp, jti, ...payloadBody } = payload

  const { accessToken, refreshToken } = await prismaClient.$transaction(
    async (prisma) => {
      const exist = await prisma.token.findFirst({
        where: {
          token: cookie,
          is_logged_out: false,
        },
      })

      if (!exist) {
        await prisma.token.deleteMany({
          where: { user_id: payloadBody.id },
        })
        throw new ResponseStatusError(401, 'Unauthorized')
      }

      if (exist.expired_at < new Date()) {
        throw new ResponseStatusError(401, 'Unauthorized')
      }

      await prisma.token.delete({
        where: {
          id: exist.id,
        },
      })

      const accessTokenMs = parseInt(process.env.EXPIRED_ACCESSTOKEN, 10)
      const refreshTokenMs = parseInt(process.env.EXPIRED_REFRESHTOKEN, 10)

      const accessToken = createJwt(payloadBody, accessTokenMs)
      const refreshToken = createJwt(payloadBody, refreshTokenMs)

      await prisma.token.create({
        data: {
          token: refreshToken,
          is_logged_out: false,
          expired_at: new Date(Date.now() + refreshTokenMs),
          user: {
            connect: {
              id: payloadBody.id,
            },
          },
        },
      })

      return {
        accessToken: accessToken,
        refreshToken: refreshToken,
      }
    },
  )

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    maxAge: parseInt(process.env.EXPIRED_REFRESHTOKEN, 10),
  })

  return {
    accessToken: accessToken,
  }
}

async function logout(req, res) {
  const cookie = req.cookies['refreshToken']

  if (!cookie) {
    throw new ResponseStatusError(401, 'Unauthorized')
  }

  const token = await prismaClient.token.findFirst({
    where: {
      token: cookie,
      is_logged_out: false,
    },
  })

  if (!token) {
    throw new ResponseStatusError(401, 'Unauthorized')
  }

  await prismaClient.token.delete({
    where: {
      id: token.id,
    },
  })

  res.cookie('refreshToken', null, { httpOnly: true, maxAge: 0 })
}

function createJwt(payload, exp) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: Math.floor(exp / 1000),
    jwtid: uuidv4(),
  })
}

export default {
  register,
  login,
  refreshToken,
  logout,
}
