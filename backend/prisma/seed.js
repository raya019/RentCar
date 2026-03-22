import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { DEAFULT_AVATAR } from '../src/util/MultiPart.js'

const prisma = new PrismaClient()

const carEntries = [
  {
    brand: 'Honda',
    name: 'Brio',
    color: 'Orange',
    thumbnail: 'uploads/47d15fa2-8acf-4cd2-b60d-e27d49bc900d-1758631077223.png',
    year: 2021,
    price: 550000,
  },
  {
    brand: 'Honda',
    name: 'Brio',
    color: 'White',
    thumbnail: 'uploads/57bc629f-da85-471c-baba-0c240a09d097-1758631077192.png',
    year: 2020,
    price: 550000,
  },

  {
    name: 'Avanza',
    brand: 'Toyota',
    color: 'Hitam',
    thumbnail: 'uploads/f777dfa9-9710-49f4-9171-a37bba5359a9-1758631902038.png',
    year: 2022,
    price: 700000,
  },

  {
    name: 'Innova',
    brand: 'Toyota',
    color: 'Hitam',
    thumbnail: 'uploads/7c9ee34b-8735-4482-a685-0751f987e9c2-1758631077234.png',
    year: 2023,
    price: 800000,
  },
]

const imageCar = {
  White: [
    '57bc629f-da85-471c-baba-0c240a09d097-1758631077192',
    '70e76b17-4506-4114-88a8-5845287e84af-1758631077217',
    'b7904e8b-b153-4412-b950-d1f5ad152b71-1758631077213',
  ],
  Orange: [
    '003bbf98-308b-40d5-aa62-0077cdffb1f8-1758631077220',
    '47d15fa2-8acf-4cd2-b60d-e27d49bc900d-1758631077223',
    '23becdb3-f9cc-4876-b52c-0e0feda4c20a-1758713329150',
  ],
  Avanza: [
    'e5a761bd-e601-4516-9c93-dd34f4c4cd77-1758631077226',
    'efa10564-6ab7-4953-bdf6-b5adde76de5a-1758631077229',
    'e762e632-7a22-4095-9bfe-b63bfada873f-1758702845959',
  ],
  Innova: [
    '7c9ee34b-8735-4482-a685-0751f987e9c2-1758631077234',
    'f777dfa9-9710-49f4-9171-a37bba5359a9-1758631902038',
    '47c61881-5846-44f1-8726-4b898278d5c9-1758702845978',
  ],
}

const dataCar = Array.from({ length: 24 }, (_, i) => {
  const entry = carEntries[i % carEntries.length]
  return {
    ...entry,
    license_car: `L123${i}`,
    status: i < 16 ? 'AVAILABLE' : 'RENTED',
  }
})

async function main() {
  const hashedAdmin = await bcrypt.hash('admin12345', 10)
  const hashedUser = await bcrypt.hash('user12345', 10)

  await prisma.user.create({
    data: {
      name: 'admin',
      email: 'admin@gmail.com',
      password: hashedAdmin,
      role: 'ADMIN',
      avatar: `uploads/${DEAFULT_AVATAR}`,
    },
  })

  await prisma.user.create({
    data: {
      name: 'john',
      email: 'john@gmail.com',
      password: hashedUser,
      phone_number: '081234567890',
      address: 'Jl. Example No. 123',
      role: 'USER',
      avatar: `uploads/${DEAFULT_AVATAR}`,
    },
  })

  await prisma.car.createMany({
    data: dataCar,
  })

  const createdCars = await prisma.car.findMany()

  const carImages = createdCars.flatMap((car, i) => {
    let img = []
    if (
      car.brand === 'Honda' &&
      (car.color === 'White' || car.color === 'Orange')
    ) {
      img = imageCar[car.color]
    } else if (car.name === 'Innova') {
      img = imageCar['Innova']
    } else if (car.name === 'Avanza') {
      img = imageCar['Avanza']
    }

    return img.map((url) => ({
      car_id: car.id,
      image_url: `uploads/${url}.png`,
    }))
  })

  await prisma.carImage.createMany({
    data: carImages,
  })

  // Dummy Rental & Payment
  const user = await prisma.user.findFirst({ where: { role: 'USER' } })
  const rentedCars = createdCars.filter((car) => car.status === 'RENTED')

  for (let i = 0; i < rentedCars.length; i++) {
    const car = rentedCars[i]
    // Tanggal berbeda tiap rental
    const startDate = new Date(2026, 1, 10 + i)
    const endDate = new Date(2026, 1, 10 + i + 3)
    const totalPrice = car.price * 2
    const rental = await prisma.rental.create({
      data: {
        start_date: startDate,
        end_date: endDate,
        total_price: totalPrice,
        user_id: user.id,
        car_id: car.id,
      },
    })
    // Payment dummy
    await prisma.payment.create({
      data: {
        order_id: `ORD-${i + 1}`,
        amount: totalPrice,
        status: 'PAID',
        payment_date: new Date(2026, 1, 10 + i),
        transaction_id: `TX-${i + 1}`,
        payment_type: 'BCA_VA',
        rental_id: rental.id,
      },
    })
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
