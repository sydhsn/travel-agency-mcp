import { Module } from '@nestjs/common';
import { TravelModule } from './travel/travel.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/travel-app'),
    TravelModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
