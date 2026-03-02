import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { TravelService } from './travel.service';
import type { CreateTravelerDto } from './travel.types';

@ApiTags('travelers')
@Controller('travel')
export class TravelController {
  constructor(private readonly travelService: TravelService) {}

  // Tool 1 — Add Traveler
  @Post('travelers')
  @ApiOperation({ summary: 'Add a new traveler' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'email', 'phone', 'passportNumber', 'destination'],
      properties: {
        name: { type: 'string', example: 'John Doe' },
        email: { type: 'string', example: 'john@example.com' },
        phone: { type: 'string', example: '+1-555-0100' },
        passportNumber: { type: 'string', example: 'P1234567' },
        destination: { type: 'string', example: 'Paris, France' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Traveler created successfully' })
  @ApiResponse({
    status: 400,
    description: 'name, email and destination are required',
  })
  async createTraveler(@Body() body: CreateTravelerDto) {
    if (!body.name || !body.email || !body.destination) {
      throw new HttpException(
        'name, email and destination are required',
        HttpStatus.BAD_REQUEST,
      );
    }
    return this.travelService.addTraveler(body);
  }

  // Tool 2 — View All Travelers
  @Get('travelers')
  @ApiOperation({ summary: 'Get all travelers' })
  @ApiResponse({ status: 200, description: 'Returns list of all travelers' })
  async getAllTravelers() {
    return this.travelService.listTravelers();
  }

  // Tool 3 — View Travelers by Destination
  @Get('travelers/destination/:destination')
  @ApiOperation({ summary: 'Get travelers who booked a trip to a destination' })
  @ApiParam({
    name: 'destination',
    description: 'Trip destination',
    example: 'Paris',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns travelers who booked trips to the destination',
  })
  @ApiResponse({
    status: 404,
    description: 'No travelers found for this destination',
  })
  async getTravelersByDestination(@Param('destination') destination: string) {
    const travelers =
      await this.travelService.getTravelersByDestination(destination);
    if (!travelers.length) {
      throw new HttpException(
        `No travelers found for destination: ${destination}`,
        HttpStatus.NOT_FOUND,
      );
    }
    return travelers;
  }
}
