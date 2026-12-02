import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { Film } from '../../films/schemas/film.schema';
import { Hall } from '../../halls/schemas/hall.schema';

@Schema({ _id: false })
export class ShowingSeat {
  @Prop({ required: true })
  row: number;

  @Prop({ required: true })
  seat: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, default: null })
  bookingId: Types.ObjectId | null;
}

export const ShowingSeatSchema = SchemaFactory.createForClass(ShowingSeat);

@Schema({ _id: false })
export class BookedSeat {
  @Prop({ required: true })
  row: number;

  @Prop({ required: true })
  seat: number;
}

export const BookedSeatSchema = SchemaFactory.createForClass(BookedSeat);

@Schema()
export class ShowingBooking {
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  _id: Types.ObjectId;

  @Prop({ type: [BookedSeatSchema], required: true })
  seats: BookedSeat[];

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;
}

export const ShowingBookingSchema = SchemaFactory.createForClass(ShowingBooking);

export type ShowingDocument = HydratedDocument<Showing>;

@Schema({ collection: 'showings' })
export class Showing {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Film.name, required: true })
  film: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Hall.name, required: true })
  hall: Types.ObjectId;

  @Prop({ type: Date, required: true })
  startsAt: Date;

  @Prop({ required: true })
  price: number;

  @Prop({ type: [ShowingSeatSchema], default: [] })
  seats: ShowingSeat[];

  @Prop({ type: [ShowingBookingSchema], default: [] })
  bookings: ShowingBooking[];
}

export const ShowingSchema = SchemaFactory.createForClass(Showing);