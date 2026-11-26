import { join } from 'path'
import supertest from 'supertest'
import { app } from '../src/application/app.js'
import { prismaClient } from '../src/util/PrismaClient.js'
import {
  cleanupNewUploads,
  clearCars,
  clearDatabase,
  copyTestImage,
  createTestUser,
  snapshotUploads,
} from './helpers/testHelper.js'

async function loginAdmin() {
  return await supertest(app)
    .post('/api/login')
    .send({ email: 'admin@gmail.com', password: 'admin12345' })
}

async function createCar(license) {
  const [image1, image2, image3, image4] = await Promise.all([
    copyTestImage('image1'),
    copyTestImage('image2'),
    copyTestImage('image3'),
    copyTestImage('image4'),
  ])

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
            { image_url: `uploads/${image2}.png` },
            { image_url: `uploads/${image3}.png` },
            { image_url: `uploads/${image4}.png` },
          ],
        },
      },
    },
    include: { car_image: true },
  })
}

beforeAll(async () => {
  await clearDatabase()
  await createTestUser({
    name: 'admin',
    email: 'admin@gmail.com',
    password: 'admin12345',
    role: 'ADMIN',
  })
})

afterAll(async () => {
  await clearDatabase()
  await prismaClient.$disconnect()
})

describe('POST /api/admin/createCar', () => {
  let accessToken
  let uploadSnapshot

  beforeEach(async () => {
    uploadSnapshot = await snapshotUploads()
    await clearCars()
    await prismaClient.token.deleteMany()

    const login = await loginAdmin()
    accessToken = login.body.data.accessToken
  })

  afterEach(async () => {
    await clearCars()
    await prismaClient.token.deleteMany()
    await cleanupNewUploads(uploadSnapshot)
  })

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
      .attach('new_image', join(__dirname, 'images/image1.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))
      .attach('new_image', join(__dirname, 'images/image3.png'))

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
      .attach('new_image', join(__dirname, 'images/image1.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))
      .attach('new_image', join(__dirname, 'images/image3.png'))

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('License Car Already Exist')
  })

  it('should be failed new_image < 3', async () => {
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
      .attach('new_image', join(__dirname, 'images/image1.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))

    expect(result.status).toBe(400)
    expect(result.body.error[0]).toBe(
      'Too small: expected array to have >=3 items',
    )
  })

  it('should be failed new_image > 3', async () => {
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
      .attach('new_image', join(__dirname, 'images/image1.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))
      .attach('new_image', join(__dirname, 'images/image2.png'))

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Unexpected file field')
  })
})

describe('PUT /api/admin/updateCar', () => {
  let accessToken
  let uploadSnapshot

  beforeEach(async () => {
    uploadSnapshot = await snapshotUploads()
    await clearCars()
    await prismaClient.token.deleteMany()

    const login = await loginAdmin()
    accessToken = login.body.data.accessToken
  })

  afterEach(async () => {
    await clearCars()
    await prismaClient.token.deleteMany()
    await cleanupNewUploads(uploadSnapshot)
  })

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
      .put('/api/admin/updateCar/123456')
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

describe('PATCH /api/admin/updateCarImage', () => {
  let accessToken
  let uploadSnapshot

  beforeEach(async () => {
    uploadSnapshot = await snapshotUploads()
    await clearCars()
    await prismaClient.token.deleteMany()

    const login = await loginAdmin()
    accessToken = login.body.data.accessToken
  })

  afterEach(async () => {
    await clearCars()
    await prismaClient.token.deleteMany()
    await cleanupNewUploads(uploadSnapshot)
  })

  it('should be Success update car image thumbnail', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('thumbnail', join(__dirname, 'images/image5.png'))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const updatedCar = await prismaClient.car.findUnique({
      where: { id: car.id },
      include: { car_image: true },
    })

    expect(result.body.data.thumbnail).toBe(updatedCar.thumbnail)
    expect(updatedCar.thumbnail).not.toBe(car.thumbnail)
  })

  it('should be Success update car image send 1 new_image', async () => {
    const car = await createCar('L1234ABC')
    const targetImage = car.car_image[0]

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('new_image', join(__dirname, 'images/image5.png'))
      .field('image_id', JSON.stringify([targetImage.id]))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const updatedCar = await prismaClient.car.findUnique({
      where: { id: car.id },
      include: { car_image: true },
    })

    const resImg = result.body.data.car_image.find((i) => i.id === targetImage.id)
    const dbImg = updatedCar.car_image.find((i) => i.id === targetImage.id)

    expect(resImg.image_url).toBe(dbImg.image_url)
    expect(dbImg.image_url).not.toBe(targetImage.image_url)
  })

  it('should be Success update car image send 3 new_image', async () => {
    const car = await createCar('L1234ABC')
    const imageIds = car.car_image.map((img) => img.id)

    const result = await supertest(app)
      .patch(`/api/admin/updateCarImage/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('new_image', join(__dirname, 'images/image5.png'))
      .attach('new_image', join(__dirname, 'images/image6.png'))
      .attach('new_image', join(__dirname, 'images/image7.png'))
      .field('image_id', JSON.stringify(imageIds))

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Image Car')

    const updatedCar = await prismaClient.car.findUnique({
      where: { id: car.id },
      include: { car_image: true },
    })

    car.car_image.forEach((oldImg) => {
      const resImg = result.body.data.car_image.find((i) => i.id === oldImg.id)
      const dbImg = updatedCar.car_image.find((i) => i.id === oldImg.id)
      expect(resImg.image_url).toBe(dbImg.image_url)
      expect(dbImg.image_url).not.toBe(oldImg.image_url)
    })
  })

  it('should be failed update image car not found', async () => {
    const result = await supertest(app)
      .patch('/api/admin/updateCarImage/123456')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('thumbnail', join(__dirname, 'images/image4.png'))

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Car Not Found')
  })
})

describe('DELETE /api/admin/deleteCar', () => {
  let accessToken
  let uploadSnapshot

  beforeEach(async () => {
    uploadSnapshot = await snapshotUploads()
    await clearCars()
    await prismaClient.token.deleteMany()

    const login = await loginAdmin()
    accessToken = login.body.data.accessToken
  })

  afterEach(async () => {
    await clearCars()
    await prismaClient.token.deleteMany()
    await cleanupNewUploads(uploadSnapshot)
  })

  it('should be Success delete car', async () => {
    const car = await createCar('L1234ABC')

    const result = await supertest(app)
      .delete(`/api/admin/deleteCar/${car.id}`)
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(200)
    expect(result.body.data).toBeNull()
    expect(result.body.message).toBe('Success Delete Car')

    const carExist = await prismaClient.car.count({
      where: { id: car.id },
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

describe('GET /api/auth/current (admin)', () => {
  let accessToken

  beforeEach(async () => {
    await prismaClient.token.deleteMany()
    const login = await loginAdmin()
    accessToken = login.body.data.accessToken
  })

  it('should be Success current admin', async () => {
    const result = await supertest(app)
      .get('/api/auth/current')
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
    expect(result.body.data.role).toBe('ADMIN')
  })
})
