import { WebResponse } from '../model/WebResponse.js'
import authService from '../services/AuthService.js'

function register(req, res, next) {
  authService
    .register(req)
    .then(() =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Register', null, null)),
    )
    .catch((error) => next(error))
}

function login(req, res, next) {
  authService
    .login(req, res)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Login', result, null)),
    )
    .catch((error) => next(error))
}

export default {
  register,
  login,
}
