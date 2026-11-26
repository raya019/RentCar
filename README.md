# RentCar (SewaMobil)

## Description

Full-stack car rental web application built with Express, Prisma (PostgreSQL), and Vue 3.

## Project setup

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev

# Frontend
cd ../frontend
npm install
```

## Compile and run the project

```bash
# Backend (development)
cd backend
npm run dev

# Backend (production)
npm run start

# Frontend (development)
cd frontend
npm run dev

# Frontend (production build)
npm run build
```

## Run tests

```bash
# Backend integration tests
cd backend
npx jest --runInBand
```

## License

ISC
