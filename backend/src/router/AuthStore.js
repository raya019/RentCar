import express from 'express'
import { authJwt } from '../middleware/JwtMiddleware.js'
import UserController from '../controller/UserController.js'
import { uploads } from '../util/MultiPart.js'

export const routeAuth = new express.Router()

routeAuth.post('/refreshtoken', UserController.refreshToken)
routeAuth.post('/logout', UserController.logout)

routeAuth.use(authJwt)

routeAuth.get('/current', UserController.current)
routeAuth.put('/current', UserController.updateUser)
routeAuth.post('/changePassword', UserController.changeUserPassword)
routeAuth.put(
  '/updateImage',
  uploads.single('avatar'),
  UserController.updateUserImage,
)
