import express from 'express'
import PaymentController from '../controller/PaymentController.js'
import { authJwt, authRoles } from '../middleware/JwtMiddleware.js'

export const routePayment = new express.Router()

routePayment.use(authJwt, authRoles('USER'))

routePayment.post('/payment', PaymentController.checkout)
routePayment.post('/notification', PaymentController.handleNotification)
