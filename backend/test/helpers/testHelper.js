import bcrypt from 'bcrypt'
import { copyFile, readdir, unlink } from 'fs/promises'
import { join } from 'path'
import { cwd } from 'process'
import { v4 as uuid } from 'uuid'
import { DEAFULT_AVATAR } from '../../src/util/MultiPart.js'
import { prismaClient } from '../../src/util/PrismaClient.js'

export async function clearCars() {
  await prismaClient.payment.deleteMany()
  await prismaClient.rental.deleteMany()
  await prismaClient.carImage.deleteMany()
  await prismaClient.car.deleteMany()
}

export async function clearDatabase() {
  await clearCars()
  await prismaClient.token.deleteMany()
  await prismaClient.user.deleteMany()
}

export async function createTestUser({
  name = 'john',
  email = 'john@gmail.com',
  password = 'rahasia1234',
  role = 'USER',
} = {}) {
  const hashedPassword = await bcrypt.hash(password, 10)
  return await prismaClient.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
      avatar: `uploads/${DEAFULT_AVATAR}`,
    },
  })
}

export async function snapshotUploads() {
  const dir = join(cwd(), 'uploads')
  try {
    return new Set(await readdir(dir))
  } catch {
    return new Set()
  }
}

export async function cleanupNewUploads(beforeFiles) {
  const dir = join(cwd(), 'uploads')
  try {
    const currentFiles = await readdir(dir)
    const added = currentFiles.filter((file) => !beforeFiles.has(file))
    await Promise.all(
      added.map((file) => unlink(join(dir, file)).catch(() => {})),
    )
  } catch {
    // ignore if uploads dir does not exist
  }
}

export async function copyTestImage(image) {
  const name = `${uuid()}-${Date.now()}`
  await copyFile(
    join(cwd(), `test/images/${image}.png`),
    join(cwd(), `uploads/${name}.png`),
  )
  return name
}
