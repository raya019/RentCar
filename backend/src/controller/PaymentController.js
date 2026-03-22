import { WebResponse } from '../model/WebResponse.js'
import PaymentService from '../services/PaymentService.js'

function checkout(req, res, next) {
  PaymentService.checkout(req)
    .then((result) =>
      res.status(200).json(new WebResponse(null, null, result, null)),
    )
    .catch((error) => next(error))
}

function handleNotification(req, res, next) {
  PaymentService.handleNotification(req)
    .then((result) =>
      res.status(200).json(new WebResponse(null, null, result, null)),
    )
    .catch((error) => next(error))
}

export default {
  checkout,
  handleNotification,
}
