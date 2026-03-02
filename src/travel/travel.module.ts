import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TravelController } from './travel.controller';
import { TravelMcpController } from './travel-mcp.controller';
import { TravelService } from './travel.service';
import { TravelMcpService } from './travel-mcp.service';
import { TravelerEntity, TravelerSchema } from './traveler.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TravelerEntity.name, schema: TravelerSchema },
    ]),
  ],
  controllers: [
    TravelController, // REST endpoints
    TravelMcpController, // MCP endpoints
  ],
  providers: [
    TravelService, // MongoDB logic
    TravelMcpService, // MCP tool definitions + executor
  ],
})
export class TravelModule {}
