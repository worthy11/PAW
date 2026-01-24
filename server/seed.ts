import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

import Doctor from './models/Doctor';
import Appointment from './models/Appointment';
import User from './models/User';
import Settings from './models/Settings';

dotenv.config();

const doctors = [
  {
    id: 1,
    imie: "Jan",
    nazwisko: "Kowalski",
    specjalizacja: "Kardiolog",
    telefon: "123-456-789",
    email: "jan.kowalski@przychodnia.pl",
    availability: [
      { id: "1", type: "recurring" as const, dateFrom: "01.01.2026", dateTo: "31.12.2026", daysOfWeek: [1, 2, 4, 6], timeSlots: [{ from: "08:00", to: "12:30" }] },
      { id: "2", type: "single" as const, date: "15.01.2026", timeSlots: [{ from: "10:00", to: "14:00" }] }
    ],
    absence: [{ id: "1", type: "single" as const, date: "05.01.2026" }]
  },
  {
    id: 2,
    imie: "Anna",
    nazwisko: "Nowak",
    specjalizacja: "Pediatra",
    telefon: "987-654-321",
    email: "anna.nowak@przychodnia.pl",
    availability: [{ id: "3", type: "recurring" as const, dateFrom: "01.01.2026", dateTo: "31.12.2026", daysOfWeek: [1, 3, 5], timeSlots: [{ from: "09:00", to: "13:00" }] }],
    absence: []
  },
  {
    id: 3,
    imie: "Piotr",
    nazwisko: "Wiśniewski",
    specjalizacja: "Ortopeda",
    telefon: "555-123-456",
    email: "piotr.wisniewski@przychodnia.pl",
    availability: [{ id: "4", type: "recurring" as const, dateFrom: "01.01.2026", dateTo: "31.12.2026", daysOfWeek: [2, 4, 6], timeSlots: [{ from: "10:00", to: "15:00" }] }],
    absence: []
  }
];

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/consultations';
  await mongoose.connect(uri);
  
  await Doctor.deleteMany({});
  await Appointment.deleteMany({});
  await User.deleteMany({});
  await Settings.deleteMany({});
  
  await Doctor.insertMany(doctors);
  
  const adminPassword = await bcrypt.hash('admin123', 10);
  await User.create({
    email: 'admin@przychodnia.pl',
    password: adminPassword,
    name: 'Administrator',
    role: 'admin'
  });
  
  for (const doc of doctors) {
    const docPassword = await bcrypt.hash('doctor123', 10);
    await User.create({
      email: doc.email,
      password: docPassword,
      name: `${doc.imie} ${doc.nazwisko}`,
      role: 'doctor',
      doctorId: doc.id
    });
  }
  
  await Settings.create({ key: 'sessionPersistence', value: 'local' });
  
  console.log('Database seeded');
  console.log('Admin: admin@przychodnia.pl / admin123');
  console.log('Doctors: [email from data] / doctor123');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
