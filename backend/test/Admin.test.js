import { copyFile, unlink } from 'fs/promises'
import { join } from 'path'
import { cwd } from 'process'
import supertest from 'supertest'
import { v4 as uuid } from 'uuid'
import { app } from '../src/application/app.js'
import { ResponseStatusError } from '../src/Error/ResponseStatusError.js'
import { prismaClient } from '../src/util/PrismaClient.js'
import { logger } from '../src/application/logger.js'

async function loginUser() {
  return await supertest(app)
    .post('/api/auth/login')
    .send({ email: 'admin@gmail.com', password: 'admin12345' })
}

function makeImage(image) {
  const name = `${uuid()}-${Date.now()}`
  copyFile(
    join(cwd(), `test/images/${image}.png`),
    join(cwd(), `uploads/${name}.png`)
  ).catch((err) => console.log(err))

  return name
}

async function createCar(license) {
  const image1 = makeImage('image1')
  const image2 = makeImage('image2')
  const image3 = makeImage('image3')
  const image4 = makeImage('image4')

  return await prismaClient.car.create({
    data: {
      name: 'Car 1',
      brand: 'Toyota',
      year: 2022,
      color: 'Red',
      price: 1000000,
      license_car: license,
      thumbnail: `uploads/${image1}.png`,
      status: 'AVAILABLE',
      car_image: {
        createMany: {
          data: [
            {
              image_url: `uploads/${image2}.png`,
            },
            {
              image_url: `uploads/${image3}.png`,
            },
            {
              image_url: `uploads/${image4}.png`,
            },
          ],
        },
      },
    },
    include: { car_image: true },
  })
}

async function deleteCar() {
  const cars = await prismaClient.car.findMany({
    where: {
      name: 'Car 1',
    },
    include: {
      car_image: true,
    },
  })

  await Promise.all(
    cars.map((item) =>
      unlink(item.thumbnail).catch((err) => {
        throw new ResponseStatusError(500, err.message)
      })
    )
  )

  await Promise.all(
    cars.map((item) =>
      item.car_image.map((image) => {
        unlink(image.image_url).catch((err) => {
          throw new ResponseStatusError(500, err.message)
        })
      })
    )
  )

  await prismaClient.carImage.deleteMany()
  await prismaClient.car.deleteMany()
  await prismaClient.token.deleteMany()
}

describe('POST /api/admin/createCar', () => {
  let accessToken
  beforeEach(async () => {
    const login = await loginUser()

    accessToken = login.body.data.accessToken
    await prismaClient.carImage.deleteMany()
    await prismaClient.car.deleteMany()
  })

  afterEach(async () => await deleteCar())

  it('should be Success create car', async () => {
    const result = await supertest(app)
      .post('/api/admin/createCar')
      .set('Authorization', `Bearer ${accessToken}`)
      .type('multipart/form-data')
      .field({
        name: 'Car 1',
        brand: 'Toyota',
        year: '2022',
        color: 'Red',
        price: '1000000',
        license_car: 'L1234ABC',
      })
      .attach('thumbnail', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))
      .attach('car_image', join(__dirname, 'images/image3.png'))

    expect(result.status).toBe(200)
    expect(result.body).toBeDefined()
    expect(result.body.data).toBeDefined()
    expect(result.body.message).toBe('Success Create Car')
  })

  it('should be failed create car license exist', async () => {
    await createCar('L1234ABC')
    const result = await supertest(app)
      .post('/api/admin/createCar')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .field({
        name: 'Car 1',
        brand: 'Toyota',
        year: 2022,
        color: 'Red',
        price: 1000000,
        license_car: 'L1234ABC',
      })
      .attach('thumbnail', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))
      .attach('car_image', join(__dirname, 'images/image3.png'))

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('License Car Already Exist')
  })

  it('should be failed car_image >= 3', async () => {
    const result = await supertest(app)
      .post('/api/admin/createCar')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .field({
        name: 'Car 2',
        brand: 'Toyota',
        year: '2024',
        color: 'Red',
        price: 1000000,
        license_car: 'L1235ABC',
      })
      .attach('thumbnail', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))

    expect(result.status).toBe(400)
    expect(result.body.error[0]).toBe(
      'Too small: expected array to have >=3 items'
    )
  })

  it('should be failed car_image <= 3', async () => {
    const result = await supertest(app)
      .post('/api/admin/createCar')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .field({
        name: 'Car 2',
        brand: 'Toyota',
        year: '2024',
        color: 'Red',
        price: 1000000,
        license_car: 'L1235ABC',
      })
      .attach('thumbnail', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image1.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))
      .attach('car_image', join(__dirname, 'images/image2.png'))

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Unexpected field')
  })
})

describe('PUT /api/admin/updateCar', () => {
  let accessToken

  beforeEach(async () => {
    const login = await loginUser()

    accessToken = login.body.data.accessToken
    await prismaClient.carImage.deleteMany()
    await prismaClient.car.deleteMany()
  })

  afterEach(async () => await deleteCar())

  it('should be Success update car', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .put(`/api/admin/updateCar/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Car 1',
        brand: 'Honda',
        year: '2022',
        color: 'Red',
        price: 1000000,
        status: car.status,
        license_car: 'L1234ABC',
      })

    expect(result.status).toBe(200)
    expect(result.body).toBeDefined()
    expect(result.body.data).toBeDefined()
    expect(result.body.data.brand).toBe('Honda')
    expect(result.body.message).toBe('Success Update Car')
  })

  it('should be failed update car not found', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .put(`/api/admin/updateCar/123456`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Car 1',
        brand: 'Honda',
        year: '2022',
        color: 'Red',
        price: 1000000,
        status: car.status,
        license_car: car.license_car,
      })

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Car Not Found')
  })

  it('should be failed update car license exist', async () => {
    const car1 = await createCar('L1234ABC')
    const car2 = await createCar('L1235ABC')

    const result = await supertest(app)
      .put(`/api/admin/updateCar/${car2.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Car 1',
        brand: 'Honda',
        year: '2022',
        color: 'Red',
        price: 1000000,
        status: car2.status,
        license_car: car1.license_car,
      })

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('License Car Already Exist')
  })
})

describe('PATCH /api/admin/updateImageCar', () => {
  let accessToken

  beforeEach(async () => {
    const login = await loginUser()

    accessToken = login.body.data.accessToken
    await prismaClient.carImage.deleteMany()
    await prismaClient.car.deleteMany()
  })

  afterEach(async () => await deleteCar())

  it('should be Success update car image thumbnail', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('thumbnail', join(__dirname, 'images/image5.png'))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const car1 = await prismaClient.car.findUnique({
      where: {
        id: car.id,
      },
      include: {
        car_image: true,
      },
    })

    expect(result.body.data.thumbnail).toBe(car1.thumbnail)
  })

  it('should be Success update car image send 1 car_image', async () => {
    const car = await createCar('L1234ABC')

    const newImage = join(__dirname, 'images/image5.png')

    const carImage = car.car_image[0]

    const bodyCarImage = [
      {
        id: carImage.id,
        image_url: carImage.image_url,
        image: newImage.split('images\\')[1],
      },
    ]

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('car_image', newImage)
      .field('car_image_data', JSON.stringify(bodyCarImage))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const car1 = await prismaClient.car.findUnique({
      where: {
        id: car.id,
      },
      include: {
        car_image: true,
      },
    })

    expect(result.body.data.car_image[0].image_url).toBe(
      car1.car_image[0].image_url
    )
  })

  it('should be Success update car image send 3 car_image', async () => {
    const car = await createCar('L1234ABC')

    const newImage1 = join(__dirname, 'images/image5.png')
    const newImage2 = join(__dirname, 'images/image5.png')
    const newImage3 = join(__dirname, 'images/image5.png')

    const carImage = car.car_image[0]

    const bodyCarImage = [
      {
        id: carImage.id,
        image_url: carImage.image_url,
        image: newImage1.split('images\\')[1],
      },
      {
        id: carImage.id,
        image_url: carImage.image_url,
        image: newImage2.split('images\\')[1],
      },
      {
        id: carImage.id,
        image_url: carImage.image_url,
        image: newImage3.split('images\\')[1],
      },
    ]

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('car_image', newImage1)
      .attach('car_image', newImage2)
      .attach('car_image', newImage3)
      .field('car_image_data', JSON.stringify(bodyCarImage))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const car1 = await prismaClient.car.findUnique({
      where: {
        id: car.id,
      },
      include: {
        car_image: true,
      },
    })

    car.car_image.forEach((item, index) => {
      expect(result.body.data.car_image[index].image_url).toBe(
        car1.car_image[index].image_url
      )
    })
  })

  it('should be failed update image car not found', async () => {
    const result = await supertest(app)
      .patch('/api/admin/updateCarImage/123456')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')

      .attach('thumbnail', join(__dirname, 'images/image4.png'))
      .attach('car_image', join(__dirname, 'images/image5.png'))
      .attach('car_image', join(__dirname, 'images/image6.png'))
      .attach('car_image', join(__dirname, 'images/image7.png'))

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Car Not Found')
  })
})

describe('DELETE /api/admin/deleteCar', () => {
  let accessToken

  beforeEach(async () => {
    const login = await loginUser()

    accessToken = login.body.data.accessToken
    await prismaClient.carImage.deleteMany()
    await prismaClient.car.deleteMany()
  })

  afterEach(async () => await deleteCar())

  it('should be Success delete car', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .delete(`/api/admin/deleteCar/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(200)
    expect(result.body.data).toBeNull()
    expect(result.body.message).toBe('Success Delete Car')

    const carExist = await prismaClient.car.count({
      where: {
        id: car.id,
      },
    })
    expect(carExist).toBe(0)
  })

  it('should be failed delete car', async () => {
    const result = await supertest(app)
      .delete('/api/admin/deleteCar/123456')
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Car Not Found')
  })
})

describe('GET /api/admin/current', () => {
  let accessToken

  beforeEach(async () => {
    const login = await loginUser()

    accessToken = login.body.data.accessToken
  })

  it('should be Success current admin', async () => {
    const result = await supertest(app)
      .get(`/api/admin/current`)
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
  })
})
