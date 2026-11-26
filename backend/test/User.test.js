import jwt from 'jsonwebtoken'
import { join } from 'path'
import supertest from 'supertest'
import { app } from '../src/application/app.js'
import { prismaClient } from '../src/util/PrismaClient.js'
import {
  cleanupNewUploads,
  clearDatabase,
  createTestUser,
  snapshotUploads,
} from './helpers/testHelper.js'

async function loginUser() {
  return await supertest(app)
    .post('/api/login')
    .send({ email: 'john@gmail.com', password: 'rahasia1234' })
}

afterAll(async () => {
  await clearDatabase()
  await prismaClient.$disconnect()
})

describe('GET /api/auth/current', () => {
  let accessToken

  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()

    const login = await loginUser()
    accessToken = login.body.data.accessToken
  })

  it('should be success get current user', async () => {
    const result = await supertest(app)
      .get('/api/auth/current')
      .set('Authorization', `Bearer ${accessToken}`)

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
    expect(result.body.data.email).toBe('john@gmail.com')
    expect(result.body.data.name).toBe('john')
  })

  it('should be failed get current user', async () => {
    const result = await supertest(app)
      .get('/api/auth/current')
      .set('Authorization', `${accessToken}`)

    expect(result.status).toBe(401)
    expect(result.body.error).toBe('Unauthorized')
  })
})

describe('POST /api/auth/changePassword', () => {
  let accessToken

  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()

    const login = await loginUser()
    accessToken = login.body.data.accessToken
  })

  it('should be success change password', async () => {
    const result = await supertest(app)
      .post('/api/auth/changePassword')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        password: 'rahasia1234',
        new_password: 'rahasia12345',
        confirm_password: 'rahasia12345',
      })

    expect(result.status).toBe(200)
    expect(result.body.message).toBe('Success Update Password')
  })

  it('should be failed change password', async () => {
    const result = await supertest(app)
      .post('/api/auth/changePassword')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        password: 'rahasia12345',
        new_password: 'rahasia12345',
        confirm_password: 'rahasia12345',
      })

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Incorrect Password')
  })

  it('should be failed confirm password does not match', async () => {
    const result = await supertest(app)
      .post('/api/auth/changePassword')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        password: 'rahasia1234',
        new_password: 'rahasia12345',
        confirm_password: 'rahasia123456',
      })

    expect(result.status).toBe(400)
    expect(result.body.error[0]).toBe('Password confirmation does not match')
  })
})

describe('PUT /api/auth/current', () => {
  let accessToken

  beforeEach(async () => {
    await clearDatabase()
    await createTestUser()

    const login = await loginUser()
    accessToken = login.body.data.accessToken
  })

  it('should be success update user', async () => {
    const result = await supertest(app)
      .put('/api/auth/current')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'John',
        phone_number: '081234567890',
        address: 'Jalan Jalan',
      })

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()
    expect(result.body.data.name).toBe('John')
    expect(result.body.data.phone_number).toBe('081234567890')
    expect(result.body.data.address).toBe('Jalan Jalan')
    expect(result.body.message).toBe('Success Update')
  })

  it('should be failed update user', async () => {
    const result = await supertest(app)
      .put('/api/auth/current')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: '',
        phone_number: '081234567890',
        address: 'Jalan Jalan',
      })

    expect(result.status).toBe(400)
    expect(result.body.error[0]).toBe(
      'Too small: expected string to have >=1 characters',
    )
  })
})

describe('PUT /api/auth/updateImage', () => {
  let accessToken
  let uploadSnapshot

  beforeEach(async () => {
    uploadSnapshot = await snapshotUploads()
    await clearDatabase()
    await createTestUser()

    const login = await loginUser()
    accessToken = login.body.data.accessToken
  })

  afterEach(async () => {
    await cleanupNewUploads(uploadSnapshot)
  })

  it('should be success update image', async () => {
    const result = await supertest(app)
      .put('/api/auth/updateImage')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('avatar', join(__dirname, 'images/image1.png'))

    expect(result.status).toBe(200)
    expect(result.body.data).toBeDefined()

    const payload = jwt.verify(accessToken, process.env.JWT_SECRET)
    const user = await prismaClient.user.findUnique({
      where: {
        id: payload.id,
      },
    })

    expect(user.avatar).toBe(result.body.data.avatar)
    expect(result.body.message).toBe('Success Update Image')
  })
})
