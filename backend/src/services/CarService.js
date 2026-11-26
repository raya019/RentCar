import { ZodError } from 'zod'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { cwd } from 'process'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import { Pagination } from '../model/Pagination.js'
import { ResponseCar } from '../model/ResponseCar.js'
import { ResponseGetCar } from '../model/ResponseGetCar.js'
import { prismaClient } from '../util/PrismaClient.js'
import { validate } from '../util/Validation.js'
import SchemaCar from '../validation/SchemaCar.js'
import { logger } from '../application/logger.js'

async function createCar(req) {
  let requestCreate

  logger.info('logger files:', req.files)
  try {
    requestCreate = validate(SchemaCar.createCar, {
      ...req.body,
      thumbnail: req.files['thumbnail'][0].path,
      new_image: req.files['new_image'].map((f) => f.path),
    })

    logger.info('Request Create:', requestCreate)
  } catch (error) {
    await cleanupFiles(req.files)
    throw error
  }

  const result = await prismaClient.$transaction(async (prisma) => {
    const exist = await prisma.car.findUnique({
      where: {
        license_car: requestCreate.license_car,
      },
    })

    if (exist) {
      await cleanupFiles(req.files)
      throw new ResponseStatusError(400, 'License Car Already Exist')
    }

    const { new_image: image, ...carData } = requestCreate

    return await prisma.car.create({
      data: {
        ...carData,
        status: 'AVAILABLE',
        car_image: {
          create: image.map((item) => ({ image_url: item })),
        },
      },
      include: { car_image: true },
    })
  })

  const { updated_at, created_at, ...data } = result

  return responseCar(data)
}

async function updateCar(req) {
  const requestUpdate = validate(SchemaCar.updateCar, req.body)

  const result = await prismaClient.$transaction(async (prisma) => {
    const existId = await prisma.car.findUnique({
      where: {
        id: req.params.id,
      },
    })

    if (!existId) {
      throw new ResponseStatusError(404, 'Car Not Found')
    }

    if (existId.license_car !== requestUpdate.license_car) {
      const existLicense = await prisma.car.findUnique({
        where: {
          license_car: requestUpdate.license_car,
        },
      })
      if (existLicense)
        throw new ResponseStatusError(400, 'License Car Already Exist')
    }

    return await prisma.car.update({
      where: {
        id: req.params.id,
      },
      data: {
        ...requestUpdate,
      },
      include: { car_image: true },
    })
  })
  const { updated_at, created_at, ...data } = result

  return responseCar(data)
}

async function updateCarImage(req) {
  try {
    // const requestUpdate = validate(SchemaCar.updateCarImage, {
    //   //validate dari req.file['thumbnail'] kemudian parse ke path
    //   thumbnail: req.files['thumbnail'] ? req.files['thumbnail'][0].path : null,
    //   //validate dari req.file['new_image'] kemudian parse ke originalname dan path
    //   new_image: req.files['new_image'] ? req.files['new_image'] : null,
    //   //validate jika req.body.car_image dan body ada maka ambil body
    //   car_image: req.body.car_image ? JSON.parse(req.body.car_image) : null,
    // })

    // logger.info('Request Update:', requestUpdate)

    // const result = await prismaClient.$transaction(async (prisma) => {
    //   //cek apakah ada data car
    //   const car = await prisma.car.findUnique({
    //     where: { id: req.params.id },
    //     include: { car_image: true },
    //   })

    //   // jika tidak ada data car maka throw error
    //   if (!car) {
    //     await cleanupFiles(req.files)
    //     throw new ResponseStatusError(404, 'Car Not Found')
    //   }

    //   const updateData = {}

    //   //cek apakah ada requestUpdate.thumbnail
    //   if (requestUpdate.thumbnail) {
    //     // jika ada maka hapus thumbnail lama
    //     await unlink(car.thumbnail)
    //     // lalu tambahkan thumbnail baru
    //     updateData.thumbnail = requestUpdate.thumbnail
    //   }

    //   //cek apakah ada requestUpdate.car_image dan requestUpdate.car_image
    //   if (
    //     requestUpdate.new_image !== null &&
    //     requestUpdate.car_image !== null
    //   ) {
    //     // ubah data car_image.image_url menjadi path pada requestUpdate.car_image
    //     const update = requestUpdate.car_image.map((item) => {
    //       const matched = requestUpdate.new_image.find(
    //         (img) => img.originalname === item.image,
    //       )

    //       logger.info('Matched Image:', matched)
    //       if (matched) item.image_url = matched.path

    //       logger.info('Updated Item:', item)
    //       return item
    //     })

    //     logger.info('Images to Update:', update)

    //     // hapus file lama
    //     await Promise.all(
    //       update.map(async (item) => {
    //         logger.info('Processing Item for Deletion:', item)
    //         const oldImg = car.car_image.find((img) => img.id === item.id)
    //         logger.info('Old Image Found:', oldImg)
    //         if (oldImg) {
    //           try {
    //             await unlink(join(cwd(), oldImg.image_url))
    //           } catch (e) {
    //             throw new ResponseStatusError(500, "File doesn't exist")
    //           }
    //         }
    //       }),
    //     )

    //     updateData.car_image = {
    //       update: update.map((i) => ({
    //         where: { id: i.id },
    //         data: { image_url: i.image_url },
    //       })),
    //     }
    //   }

    //   logger.info('Final Update Data thumbnail:', updateData.thumbnail)
    //   logger.info('Final Update Data car_image:', updateData.car_image)
    //   return await prisma.car.update({
    //     where: { id: req.params.id },
    //     data: updateData,
    //     include: { car_image: true },
    //   })
    // })

    const requestUpdate = validate(SchemaCar.updateCarImage, {
      thumbnail: req.files?.thumbnail?.[0]?.path,
      new_image: req.files?.['new_image']?.map((f) => f.path) || undefined,
      image_id: req.body.image_id ? JSON.parse(req.body.image_id) : undefined,
    })

    const result = await prismaClient.$transaction(async (prisma) => {
      //cek apakah ada data car
      const car = await prisma.car.findUnique({
        where: { id: req.params.id },
        include: { car_image: true },
      })

      // jika tidak ada data car maka throw error
      if (!car) {
        await cleanupFiles(req.files)
        throw new ResponseStatusError(404, 'Car Not Found')
      }

      const updateData = {}

      //cek apakah ada requestUpdate.thumbnail
      if (requestUpdate.thumbnail) {
        await unlink(car.thumbnail)
        updateData.thumbnail = requestUpdate.thumbnail
      }

      //cek apakah ada requestUpdate.new_image

      if (requestUpdate.new_image && requestUpdate.image_id) {
        // hapus file lama
        await Promise.all(
          requestUpdate.image_id.map(async (id, index) => {
            const oldImage = car.car_image.find((img) => img.id === id)
            if (!oldImage) return

            await unlink(join(cwd(), oldImage.image_url))

            // update data image_url
            await prisma.carImage.update({
              where: { id },
              data: {
                image_url: requestUpdate.new_image[index],
              },
            })
          }),
        )
      }

      return prisma.car.update({
        where: { id: req.params.id },
        data: updateData,
        include: { car_image: true },
      })
    })

    return responseCar(result)
  } catch (error) {
    await cleanupFiles(req.files)
    if (error instanceof ResponseStatusError || error instanceof ZodError) {
      throw error
    }
    throw new ResponseStatusError(500, error.message)
  }
}

async function deleteCar(req) {
  const id = validate(SchemaCar.deleteCar, req.params.id)

  const existDataCar = await prismaClient.car.findUnique({
    where: { id },
    include: { car_image: true },
  })

  if (!existDataCar) throw new ResponseStatusError(404, 'Car Not Found')

  const carImages = existDataCar.car_image.map((img) => img.image_url)
  const thumbnail = existDataCar.thumbnail
  logger.info('Car Images to Delete:', carImages)

  await prismaClient.$transaction(async (prisma) => {
    await prisma.carImage.deleteMany({
      where: { car_id: id },
    })

    await prisma.car.delete({
      where: { id },
      include: {
        car_image: true,
      },
    })
  })

  await Promise.all(
    carImages.map((img) =>
      unlink(join(cwd(), img)).catch((err) => {
        throw new ResponseStatusError(500, err.message)
      }),
    ),
  )

  await unlink(join(cwd(), thumbnail)).catch((err) => {
    throw new ResponseStatusError(500, err.message)
  })
}

async function getCar(req) {
  const { page, limit } = validate(SchemaCar.getCar, {
    page: req.query.page,
    limit: req.query.limit,
  })

  if (page === 0)
    throw new ResponseStatusError(400, 'Page must be greater than 0')

  const skip = (page - 1) * limit

  const data = await prismaClient.car.findMany({
    orderBy: [{ status: 'asc' }, { created_at: 'desc' }],
    include: { car_image: true },
    skip: skip,
    take: limit,
  })

  const totalData = await prismaClient.car.count()

  const responseGetCar = data.map(({ created_at, updated_at, ...item }) => item)

  const totalPage = Math.ceil(totalData / limit)
  const hasNext = page < totalPage

  return new ResponseGetCar(
    responseGetCar,
    new Pagination(page, limit, totalPage, totalData, hasNext),
  )
}

async function getCarDetails(req) {
  const id = validate(SchemaCar.getCarDetail, req.params.id)

  const data = await prismaClient.car.findFirst({
    include: { car_image: true },
    where: {
      id,
    },
  })

  if (!data) throw new ResponseStatusError(404, 'Car Not Found')

  const { created_at, updated_at, ...item } = data

  return responseCar(item)
}

async function cleanupFiles(files) {
  if (!files) return

  const allFiles = [
    ...(files.thumbnail || []).map((f) => f.path),
    ...(files.new_image || []).map((f) => f.path),
  ]

  await Promise.all(
    allFiles.map((f) =>
      unlink(f).catch((err) => new ResponseStatusError(500, err.message)),
    ),
  )
}

function responseCar(car) {
  return new ResponseCar(
    car.id,
    car.name,
    car.price,
    car.brand,
    car.color,
    car.year,
    car.thumbnail,
    car.license_car,
    car.status,
    car.car_image,
  )
}

export default {
  createCar,
  updateCar,
  updateCarImage,
  deleteCar,
  getCar,
  getCarDetails,
}
