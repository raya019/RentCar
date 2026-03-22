import express from 'express'
import carController from '../controller/CarController.js'
import authController from '../controller/AuthController.js'

export const route = new express.Router()

route.post('/api/register', authController.register)
route.post('/api/login', authController.login)
route.get('/api/getCar', carController.getCar)
route.get('/api/getCarDetail/:id', carController.getCarDetail)
