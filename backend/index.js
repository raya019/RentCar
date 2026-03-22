import { app } from './src/application/app.js'
import { logger } from './src/application/logger.js'

//Running Port
app.listen(process.env.PORT, () => {
  logger.info(`Server running on port ${process.env.PORT}`)
})
