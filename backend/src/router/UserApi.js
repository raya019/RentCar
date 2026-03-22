import express from 'express'
import PaymentController from '../controller/PaymentController.js'
import { authJwt, authRoles } from '../middleware/JwtMiddleware.js'
import UserController from '../controller/UserController.js'

export const routeUser = new express.Router()

routeUser.use(authJwt, authRoles('USER'))

routeUser.post('/payment', PaymentController.checkout)
routeUser.post('/notification', PaymentController.handleNotification)
routeUser.get('/history', UserController.history)
