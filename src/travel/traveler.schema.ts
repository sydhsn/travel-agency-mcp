import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TravelerDocument = HydratedDocument<TravelerEntity>;

@Schema({ timestamps: true, collection: 'travelers' })
export class TravelerEntity {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  passportNumber: string;

  @Prop({ required: true })
  destination: string;
}

export const TravelerSchema = SchemaFactory.createForClass(TravelerEntity);
