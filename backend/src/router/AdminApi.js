import express from 'express'
import { authJwt, authRoles } from '../middleware/JwtMiddleware.js'
import CarController from '../controller/CarController.js'
import { uploads } from '../util/MultiPart.js'

export const routeAdmin = new express.Router()

routeAdmin.use(authJwt, authRoles('ADMIN'))

const uploadImage = uploads.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'new_image', maxCount: 3 },
])

routeAdmin.post('/createCar', uploadImage, CarController.createCar)

routeAdmin.put('/updateCar/:id', CarController.updateCar)

routeAdmin.patch(
  '/updateCarImage/:id',
  uploadImage,
  CarController.updateCarImage,
)

routeAdmin.delete('/deleteCar/:id', CarController.deleteCar)
