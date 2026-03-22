import bcrypt from 'bcrypt'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { cwd } from 'process'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import { DEAFULT_AVATAR } from '../util/MultiPart.js'
import { prismaClient } from '../util/PrismaClient.js'
import { validate } from '../util/Validation.js'
import schemaUser from '../validation/SchemaUser.js'
import { Pagination } from '../model/Pagination.js'

function getUser(req) {
  if (!req.user) {
    throw new ResponseStatusError(401, 'Unauthorized')
  }
  return req.user
}

async function changePassword(req) {
  const { password, new_password, confirm_password } = validate(
    schemaUser.changePassword,
    req.body,
  )

  await prismaClient.$transaction(async (prisma) => {
    const user = await prisma.user.findUnique({
      where: {
        email: req.user.email,
      },
    })

    if (!user) throw new ResponseStatusError(401, 'Unauthorized')

    const isPasswordMatch = await bcrypt.compare(password, user.password)

    if (!isPasswordMatch)
      throw new ResponseStatusError(400, 'Incorrect Password')

    const newPassword = await bcrypt.hash(new_password, 10)

    await prisma.user.update({
      where: {
        email: req.user.email,
      },
      data: {
        password: newPassword,
      },
    })
  })
}

async function updateUser(req) {
  const request = validate(schemaUser.updateUser, req.body)

  const userUpdate = await prismaClient.user.update({
    where: {
      email: req.user.email,
    },
    data: { ...request },
  })

  const { password, ...user } = userUpdate

  return user
}

async function updateImageUser(req) {
  const avatar = validate(schemaUser.updateUserImage, req.file.path)

  const userUpdate = await prismaClient.$transaction(async (prisma) => {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    })

    if (user.avatar && !user.avatar.includes(DEAFULT_AVATAR)) {
      const path = join(cwd(), user.avatar)
      try {
        await unlink(path)
      } catch (err) {
        throw new ResponseStatusError(500, 'failed to delete image')
      }
    }

    return await prisma.user.update({
      where: {
        email: req.user.email,
      },
      data: {
        avatar,
      },
    })
  })

  const { password, ...user } = userUpdate

  return user
}

async function history(req) {
  const { page, limit } = validate(schemaUser.getHistory, {
    page: req.query.page,
    limit: req.query.limit,
  })

  if (page === 0)
    throw new ResponseStatusError(400, 'Page must be greater than 0')

  const skip = (page - 1) * limit

  const result = await prismaClient.rental.findMany({
    where: {
      user_id: req.user.id,
    },
    include: {
      car: true,
      payment: true,
    },
    orderBy: { created_at: 'desc' },
    take: limit,
    skip: skip,
  })

  const totalData = await prismaClient.rental.count({
    where: {
      user_id: req.user.id,
    },
  })
  const totalPage = Math.ceil(totalData / limit)
  const hasNext = page < totalPage

  const data = result.map((item) => {
    return {
      id: item.id,
      start_date: item.start_date,
      end_date: item.end_date,
      created_at: item.created_at,
      total_price: item.total_price,
      car_name: item.car.name,
      car_brand: item.car.brand,
      car_color: item.car.color,
      license_car: item.car.license_car,
      thumbnail: item.car.thumbnail,
      order_id: item.payment.order_id,
      payment_type: item.payment.payment_type,
      status: item.payment.status,
    }
  })

  return {
    data,
    pagination: new Pagination(page, limit, totalPage, totalData, hasNext),
  }
}

export default {
  history,
  getUser,
  changePassword,
  updateUser,
  updateImageUser,
}
