import { WebResponse } from '../model/WebResponse.js'
import carService from '../services/CarService.js'

function createCar(req, res, next) {
  carService
    .createCar(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Create Car', result, null)),
    )
    .catch((error) => next(error))
}

function updateCar(req, res, next) {
  carService
    .updateCar(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Update Car', result, null)),
    )
    .catch((error) => next(error))
}

function updateCarImage(req, res, next) {
  carService
    .updateCarImage(req)
    .then((result) =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Update Image Car', result, null)),
    )
    .catch((error) => next(error))
}

function deleteCar(req, res, next) {
  carService
    .deleteCar(req)
    .then(() =>
      res
        .status(200)
        .json(new WebResponse(null, 'Success Delete Car', null, null)),
    )
    .catch((error) => next(error))
}

function getCar(req, res, next) {
  carService
    .getCar(req)
    .then((result) => {
      res
        .status(200)
        .json(new WebResponse(null, null, result.data, result.pagination))
    })
    .catch((error) => next(error))
}

function getCarDetail(req, res, next) {
  carService
    .getCarDetails(req)
    .then((result) =>
      res.status(200).json(new WebResponse(null, null, result, null)),
    )
    .catch((error) => next(error))
}

export default {
  createCar,
  updateCar,
  updateCarImage,
  deleteCar,
  getCar,
  getCarDetail,
}
