import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import { Film, FilmSchema } from './films/schemas/film.schema';
import { Hall, HallSchema } from './halls/schemas/hall.schema';
import { Showing, ShowingSchema } from './showings/schemas/showing.schema';

async function seed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in .env');
  }

  await mongoose.connect(mongoUri);

  try {
    const FilmModel = mongoose.model(Film.name, FilmSchema);
    const HallModel = mongoose.model(Hall.name, HallSchema);
    const ShowingModel = mongoose.model(Showing.name, ShowingSchema);

    // 1. Фільми (мінімум 2)
    const filmsData = [
      { title: 'Інтерстеллар', durationMinutes: 169, releaseYear: 2014 },
      { title: 'Дюна: Частина друга', durationMinutes: 166, releaseYear: 2024 },
    ];

    const films = [];
    for (const data of filmsData) {
      let film = await FilmModel.findOne({ title: data.title }).exec();
      if (!film) {
        film = await FilmModel.create(data);
      }
      films.push(film);
    }

    // 2. Зали (мінімум 2)
    const hallsData = [
      { name: 'Зал 1 (IMAX)', rows: 8, seatsPerRow: 12 },
      { name: 'Зал 2 (VIP)', rows: 5, seatsPerRow: 8 },
    ];

    const halls = [];
    for (const data of hallsData) {
      let hall = await HallModel.findOne({ name: data.name }).exec();
      if (!hall) {
        hall = await HallModel.create(data);
      }
      halls.push(hall);
    }

    // 3. Сеанси (мінімум 4 у різні дати)
    const showingsData = [
      {
        film: films[0]._id,
        hall: halls[0],
        startsAt: new Date('2027-01-10T18:00:00.000Z'),
        price: 18000,
      },
      {
        film: films[0]._id,
        hall: halls[1],
        startsAt: new Date('2027-01-11T19:30:00.000Z'),
        price: 25000,
      },
      {
        film: films[1]._id,
        hall: halls[0],
        startsAt: new Date('2027-01-12T17:00:00.000Z'),
        price: 20000,
      },
      {
        film: films[1]._id,
        hall: halls[1],
        startsAt: new Date('2027-01-13T20:00:00.000Z'),
        price: 27000,
      },
    ];

    const showings = [];
    for (const item of showingsData) {
      let showing = await ShowingModel.findOne({
        film: item.film,
        hall: item.hall._id,
        startsAt: item.startsAt,
      }).exec();

      if (!showing) {
        const seats: { row: number; seat: number; bookingId: null }[] = [];
        for (let row = 1; row <= item.hall.rows; row++) {
          for (let seat = 1; seat <= item.hall.seatsPerRow; seat++) {
            seats.push({ row, seat, bookingId: null });
          }
        }

        showing = await ShowingModel.create({
          film: item.film,
          hall: item.hall._id,
          startsAt: item.startsAt,
          price: item.price,
          seats,
          bookings: [],
        });
      }
      showings.push(showing);
    }

    // 4. Бронювання (мінімум 1, без дублікатів при повторному запуску)
    const firstShowing = showings[0];
    if (firstShowing.bookings.length === 0) {
      const bookingId = new Types.ObjectId();
      const seatsToBook = [
        { row: 3, seat: 5 },
        { row: 3, seat: 6 },
      ];

      await ShowingModel.updateOne(
        {
          _id: firstShowing._id,
          $and: seatsToBook.map((s) => ({
            seats: { $elemMatch: { row: s.row, seat: s.seat, bookingId: null } },
          })),
        },
        {
          $set: { 'seats.$[target].bookingId': bookingId },
          $push: {
            bookings: {
              _id: bookingId,
              seats: seatsToBook,
              totalPrice: firstShowing.price * seatsToBook.length,
              createdAt: new Date(),
            },
          },
        },
        {
          arrayFilters: [
            {
              $or: seatsToBook.map((s) => ({
                'target.row': s.row,
                'target.seat': s.seat,
              })),
            },
          ],
        },
      ).exec();
    }

    console.log('Seed completed successfully!');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});