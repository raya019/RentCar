import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import { ResponseStatusError } from '../Error/ResponseStatusError.js'
import path from 'path'

export const DEAFULT_AVATAR = '3075bdba-1ad8-4810-a941-c513c2717a07.webp'

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads')
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${uuidv4()}-${Date.now()}${ext}`)
  },
})

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase()
  const mime = file.mimetype

  const allowedExt = ['.jpg', '.jpeg', '.png', '.webp']
  const allowedMime = ['image/jpeg', 'image/png', 'image/webp']

  if (allowedExt.includes(ext) && allowedMime.includes(mime)) {
    cb(null, true)
  } else {
    cb(
      new ResponseStatusError(
        400,
        'Only JPG, JPEG, PNG and WEBP Format Allowed'
      ),
      false
    )
  }
}

export const uploads = multer({
  storage: diskStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
})
