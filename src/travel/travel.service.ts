import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateTravelerDto, Traveler } from './travel.types';
import { TravelerDocument, TravelerEntity } from './traveler.schema';

// ─── Helper: map a Mongoose document to the plain Traveler shape ──────────────
function toTraveler(doc: TravelerDocument): Traveler {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    passportNumber: doc.passportNumber,
    destination: doc.destination,
    createdAt: (doc as unknown as { createdAt: Date }).createdAt.toISOString(),
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────
@Injectable()
export class TravelService {
  constructor(
    @InjectModel(TravelerEntity.name)
    private readonly travelerModel: Model<TravelerDocument>,
  ) {}

  // ─── Traveler Methods ────────────────────────────────────────────────────

  async addTraveler(dto: CreateTravelerDto): Promise<Traveler> {
    const created = await this.travelerModel.create(dto);
    return toTraveler(created);
  }

  async getTraveler(id: string): Promise<Traveler> {
    const doc = await this.travelerModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`Traveler ${id} not found`);
    return toTraveler(doc);
  }

  async listTravelers(): Promise<Traveler[]> {
    const docs = await this.travelerModel.find().exec();
    return docs.map(toTraveler);
  }

  async getTravelersByDestination(destination: string): Promise<Traveler[]> {
    const docs = await this.travelerModel
      .find({ destination: { $regex: destination, $options: 'i' } })
      .exec();
    return docs.map(toTraveler);
  }
}
