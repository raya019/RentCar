import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import midtrans from '../util/PaymentGateway.js'
import { prismaClient } from '../util/PrismaClient.js'
import { validate } from '../util/Validation.js'
import { payment } from '../validation/SchemaPayment.js'

async function checkout(req) {
  const request = validate(payment, req.body)

  const car = await prismaClient.car.findFirst({
    where: {
      id: request.car_id,
      status: 'AVAILABLE',
    },
  })

  if (!car) {
    throw new ResponseStatusError(400, 'Car Not Found')
  }
  const user = await prismaClient.user.findUnique({
    where: {
      id: request.user_id,
    },
  })

  if (user.address === null || user.phone_number === null) {
    throw new ResponseStatusError(
      400,
      'Please complete your profile before renting a car',
    )
  }

  if (car.status !== 'AVAILABLE') {
    throw new ResponseStatusError(400, 'Car is not available')
  }
  const orderId = `${uuidv4()}-${Date.now()}`

  const token = await prismaClient.$transaction(async (prisma) => {
    const param = {
      transaction_details: {
        order_id: orderId,
        gross_amount: request.total_price,
      },
    }

    try {
      const rental = await prisma.rental.create({
        data: {
          start_date: request.start_date,
          end_date: request.end_date,
          total_price: request.total_price,
          car_id: request.car_id,
          user_id: request.user_id,
        },
      })

      await prisma.payment.create({
        data: {
          order_id: orderId,
          amount: request.total_price,
          status: 'PENDING',
          rental_id: rental.id,
        },
      })

      const token = await midtrans.createTransactionToken(param)

      return token
    } catch (err) {
      throw new ResponseStatusError(500, 'Payment Failed')
    }
  })

  // const orderId = `${uuidv4()}-${Date.now()}`
  // let param = {
  //   transaction_details: {
  //     order_id: orderId,
  //     gross_amount: 350000,
  //   },
  // }

  // const token = await midtrans.createTransactionToken(param)

  return { token }
}

async function handleNotification(req) {
  try {
    const notificationJson = await midtrans.notification(req.body)

    const hash = crypto
      .createHash('sha512')
      .update(
        `${notificationJson.order_id}${notificationJson.status_code}${notificationJson.gross_amount}${process.env.MIDTRANS_SERVER_KEY}`,
      )
      .digest('hex')

    if (hash !== notificationJson.signature_key) {
      throw new ResponseStatusError(403, 'Invalid Signature Key')
    }

    const payment = await prismaClient.payment.findFirst({
      where: {
        order_id: notificationJson.order_id,
      },
      include: { rental: true },
    })

    if (!payment) {
      throw new ResponseStatusError(400, 'Payment Not Found')
    }

    let transactionStatus = notificationJson.transaction_status
    let fraudStatus = notificationJson.fraud_status
    let paymentStatus = payment.status

    if (transactionStatus === 'capture') {
      paymentStatus = fraudStatus === 'accept' ? 'PAID' : 'PENDING'
    } else if (transactionStatus === 'settlement') {
      paymentStatus = 'PAID'
    } else if (transactionStatus === 'pending') {
      paymentStatus = 'PENDING'
    } else if (transactionStatus === 'expire') {
      paymentStatus = 'EXPIRED'
    } else if (transactionStatus === 'cancel') {
      paymentStatus = 'CANCELED'
    } else if (transactionStatus === 'deny') {
      paymentStatus = 'FAILED'
    }

    await prismaClient.$transaction(async (prisma) => {
      await prisma.payment.update({
        where: { order_id: notificationJson.order_id },
        data: {
          status: paymentStatus,
          payment_date:
            paymentStatus === 'PAID' ? new Date(transaction_time) : null,
          transaction_id: notificationJson.transaction_id,
          payment_type: notificationJson.payment_type,
        },
      })

      if (paymentStatus === 'PAID') {
        await prisma.rental.update({
          where: { id: payment.rental_id },
          data: { status: 'PAID' },
        })

        await prisma.car.update({
          where: { id: payment.rental.car_id },
          data: { status: 'RENTED' },
        })
      }

      if (paymentStatus === 'CANCELED' || paymentStatus === 'EXPIRED') {
        await prisma.rental.update({
          where: { id: payment.rental_id },
          data: { status: 'CANCELED' },
        })

        if (paymentStatus === 'FAILED') {
          await prisma.rental.update({
            where: { id: payment.rental_id },
            data: { status: 'FAILED' },
          })
        }
      }
    })

    return {
      status: 'success',
      message: 'OK',
    }
  } catch (error) {
    console.log(error)
  }
}

export default {
  checkout,
  handleNotification,
}
