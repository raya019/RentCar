import supertest from 'supertest'
import { app } from '../src/application/app.js'
import { prismaClient } from '../src/util/PrismaClient.js'
import { clearCars, clearDatabase, createTestUser } from './helpers/testHelper.js'

async function loginUser() {
  return await supertest(app)
    .post('/api/login')
    .send({ email: 'john@gmail.com', password: 'rahasia1234' })
}

async function seedCars() {
  for (let index = 0; index < 12; index++) {
    await prismaClient.car.create({
      data: {
        id: `${index + 1}`,
        name: `Car ${index}`,
        brand: 'Toyota',
        year: 2022,
        color: 'Black',
        license_car: `B-123AB${index}`,
        price: 1000000,
        thumbnail: 'uploads/3075bdba-1ad8-4810-a941-c513c2717a07.webp',
        status: index % 2 === 0 ? 'AVAILABLE' : 'RENTED',
        car_image: {
          createMany: {
            data: [
              {
                image_url: 'uploads/3075bdba-1ad8-4810-a941-c513c2717a07.webp',
              },
              {
                image_url: 'uploads/3075bdba-1ad8-4810-a941-c513c2717a07.webp',
              },
              {
                image_url: 'uploads/3075bdba-1ad8-4810-a941-c513c2717a07.webp',
              },
            ],
          },
        },
      },
    })
  }
}

afterAll(async () => {
  await clearDatabase()
  await prismaClient.$disconnect()
})

describe('POST /api/register', () => {
  beforeEach(async () => {
    await clearDatabase()
  })

  it('should be success register', async () => {
    const result = await supertest(app)
      .post('/api/register')
      .send({ name: 'john', email: 'john@gmail.com', password: 'rahasia1234' })

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Register')
  })

  it('should be failed register', async () => {
    await createTestUser()

    const result = await supertest(app).post('/api/register').send({
      name: 'john12',
      email: 'john@gmail.com',
      password: 'rahasia1234',
    })

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Email Already Exist')
  })
})

describe('POST /api/login', () => {
  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()
  })

  it('should be success login', async () => {
    const result = await supertest(app)
      .post('/api/login')
      .send({ email: 'john@gmail.com', password: 'rahasia1234' })

    expect(result.status).toBe(200)
    expect(result.body).toBeDefined()
    expect(result.body.data.accessToken).toBeDefined()
    expect(result.body.data.role).toBe('USER')
    expect(result.body.message).toBe('Success Login')
  })

  it('should be failed login', async () => {
    const result = await supertest(app)
      .post('/api/login')
      .send({ email: 'john@gmail.com', password: 'rahasia1234234' })

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Incorrect Email or Password')
  })
})

describe('POST /api/auth/refreshtoken', () => {
  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()
  })

  it('should be success refreshToken', async () => {
    const login = await loginUser()
    const cookies = login.headers['set-cookie'].toString()

    const result = await supertest(app)
      .post('/api/auth/refreshtoken')
      .set('Cookie', cookies)

    expect(result.status).toBe(200)
    expect(result.body).toBeDefined()
    expect(result.body.data.accessToken).toBeDefined()
    expect(result.body.message).toBe('Success Refresh Token')
  })

  it('should be failed refreshToken', async () => {
    const result = await supertest(app).post('/api/auth/refreshtoken')

    expect(result.status).toBe(401)
    expect(result.body.error).toBe('Unauthorized')
  })
})

describe('POST /api/auth/logout', () => {
  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()
  })

  it('should be success logout', async () => {
    const login = await loginUser()
    const cookies = login.headers['set-cookie'].toString()

    const result = await supertest(app)
      .post('/api/auth/logout')
      .set('Cookie', cookies)

    expect(result.status).toBe(200)
    expect(result.body).toBeDefined()
    expect(result.body.message).toBe('Success Logout')
  })

  it('should be failed logout', async () => {
    const result = await supertest(app)
      .post('/api/auth/logout')
      .set('Cookie', 'refreshToken=kjadhfjkhsdjkf')

    expect(result.status).toBe(401)
    expect(result.body.error).toBe('Unauthorized')
  })
})

describe('GET /api/getCar', () => {
  beforeEach(async () => {
    await clearCars()
    await seedCars()
  })

  afterEach(async () => {
    await clearCars()
  })

  it('should be Success getcar Pagination', async () => {
    const result = await supertest(app)
      .get('/api/getCar')
      .query({ page: 1, limit: 6 })

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
    expect(result.body.data.length).toBe(6)
    expect(result.body.pagination.page).toBe(1)
    expect(result.body.pagination.per_page).toBe(6)
    expect(result.body.pagination.total_page).toBe(2)
    expect(result.body.pagination.total_data).toBe(12)
  })

  it('should be failed getcar Pagination', async () => {
    const result = await supertest(app)
      .get('/api/getCar')
      .query({ page: 0, limit: 10 })

    expect(result.status).toBe(400)
    expect(result.body.error[0]).toBe('Too small: expected number to be >=1')
  })
})

describe('GET /api/getCarDetail/:id', () => {
  beforeEach(async () => {
    await clearCars()
    await seedCars()
  })

  afterEach(async () => {
    await clearCars()
  })

  it('should be Success getcar Detail', async () => {
    const result = await supertest(app).get('/api/getCarDetail/1')

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
    expect(result.body.data.name).toBe('Car 0')
    expect(result.body.data.license_car).toBe('B-123AB0')
  })

  it('should be failed getcar Detail not found', async () => {
    const result = await supertest(app).get('/api/getCarDetail/15')

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Car Not Found')
  })
})
