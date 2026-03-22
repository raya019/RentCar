import { ZodError } from 'zod'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import { WebResponse } from '../model/WebResponse.js'
import jsonError from 'jsonwebtoken'
import multer from 'multer'

export const errorMiddleware = (err, req, res, next) => {
  if (!err) {
    next()
    return
  }

  console.info(err)
  if (err instanceof ResponseStatusError) {
    res
      .status(err.code)
      .json(new WebResponse(err.message, null, null, null))
      .end()
  } else if (err instanceof ZodError) {
    const messages = err.issues.map((issue) => issue.message)
    res.status(400).json(new WebResponse(messages, null, null, null)).end()
  } else if (err instanceof jsonError.TokenExpiredError) {
    res
      .status(401)
      .json(new WebResponse('Token Expired', null, null, null))
      .end()
  } else if (
    err instanceof jsonError.NotBeforeError ||
    err instanceof jsonError.JsonWebTokenError
  ) {
    res
      .status(401)
      .json(new WebResponse('Invalid Token', null, null, null))
      .end()
  } else if (err instanceof multer.MulterError) {
    res.status(400).json(new WebResponse(err.message, null, null, null)).end()
  } else {
    res
      .status(500)
      .json(new WebResponse('Internal Server Error', null, null, null))
      .end()
  }
}

export default {
  errorMiddleware,
}
