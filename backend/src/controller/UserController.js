import { WebResponse } from '../model/WebResponse.js'
import userService from '../services/UserService.js'
import authService from '../services/AuthService.js'

function refreshToken(req, res, next) {
  authService
    .refreshToken(req, res)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Refresh Token', result, null)),
    )
    .catch((error) => next(error))
}

function logout(req, res, next) {
  authService
    .logout(req, res)
    .then(() =>
      res.status(200).json(new WebResponse(null, 'Success Logout', null, null)),
    )
    .catch((error) => next(error))
}

function current(req, res, next) {
  const result = userService.getUser(req)
  return res.status(200).json(new WebResponse(null, null, result, null))
}

function changeUserPassword(req, res, next) {
  userService
    .changePassword(req)
    .then(() =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Update Password', null, null)),
    )
    .catch((error) => next(error))
}

function updateUser(req, res, next) {
  userService
    .updateUser(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Update', result, null)),
    )
    .catch((error) => next(error))
}

function updateUserImage(req, res, next) {
  userService
    .updateImageUser(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Update Image', result, null)),
    )
    .catch((error) => next(error))
}

function history(req, res, next) {
  userService
    .history(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, null, result.data, result.pagination)),
    )
    .catch((error) => next(error))
}

export default {
  history,
  current,
  changeUserPassword,
  updateUser,
  updateUserImage,
  refreshToken,
  logout,
}
