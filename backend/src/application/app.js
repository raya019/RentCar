import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { errorMiddleware } from '../middleware/ErrorMiddleware.js'
import { routeAdmin } from '../router/AdminApi.js'
import { routePayment } from '../router/PaymentApi.js'
import { route } from '../router/PublicApi.js'
import { routeUser } from '../router/UserApi.js'
import { routeAuth } from '../router/AuthStore.js'

export const app = express()

app.use(express.json())
app.use(cookieParser())
app.use('/uploads', express.static('uploads'))
app.use(
  cors({
    credentials: true,
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

//public route
app.use(route)

//auth route
app.use('/api/auth', routeAuth)

//user route
app.use('/api/user', routeUser)

//payment route
app.use('/api/transaction', routePayment)

//admin route
app.use('/api/admin', routeAdmin)

//global error
app.use(errorMiddleware)
