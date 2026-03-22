import { PrismaClient } from '@prisma/client'
import { logger } from '../application/logger.js'

export const prismaClient = new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'stdout',
      level: 'error',
    },
    {
      emit: 'stdout',
      level: 'info',
    },
    {
      emit: 'stdout',
      level: 'warn',
    },
  ],
})

prismaClient.$on('query', (e) => logger.info(e))
prismaClient.$on('error', (e) => logger.error(e))
prismaClient.$on('info', (e) => logger.info(e))
prismaClient.$on('warn', (e) => logger.warn(e))
