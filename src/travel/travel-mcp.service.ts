import { Injectable } from '@nestjs/common';
import { TravelService } from './travel.service';
import type { CreateTravelerDto } from './travel.types';

// ─── Tool Definition Type ─────────────────────────────────────────────────────
interface McpToolProperty {
  type: string;
  description: string;
}

interface McpTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, McpToolProperty>;
    required: string[];
  };
}

// ─── Tool Call Types ──────────────────────────────────────────────────────────
interface AddTravelerArgs {
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  destination: string;
}

interface GetByDestinationArgs {
  destination: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────
@Injectable()
export class TravelMcpService {
  constructor(private readonly travelService: TravelService) {}

  // ─── MCP Initialize ───────────────────────────────────────────────────────
  initialize() {
    return {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: {
        name: 'travel-agency-mcp-server',
        version: '1.0.0',
      },
    };
  }

  // ─── Tool Definitions ─────────────────────────────────────────────────────
  listTools(): { tools: McpTool[] } {
    return {
      tools: [
        {
          name: 'add_traveler',
          description:
            'Adds a new traveler to the travel agency. Use this when you need to register a new traveler with their personal details and desired destination.',
          inputSchema: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Full name of the traveler',
              },
              email: {
                type: 'string',
                description: 'Email address of the traveler (must be unique)',
              },
              phone: {
                type: 'string',
                description: 'Phone number of the traveler',
              },
              passportNumber: {
                type: 'string',
                description: 'Passport number of the traveler',
              },
              destination: {
                type: 'string',
                description: 'Travel destination e.g. Paris, France',
              },
            },
            required: [
              'name',
              'email',
              'phone',
              'passportNumber',
              'destination',
            ],
          },
        },
        {
          name: 'list_travelers',
          description:
            'Returns a list of all registered travelers in the system. Use this to view all travelers.',
          inputSchema: {
            type: 'object',
            properties: {},
            required: [],
          },
        },
        {
          name: 'get_travelers_by_destination',
          description:
            'Finds all travelers who are going to a specific destination. Use this when you need to filter travelers by their destination.',
          inputSchema: {
            type: 'object',
            properties: {
              destination: {
                type: 'string',
                description:
                  'Destination to search for e.g. Paris, Tokyo, London',
              },
            },
            required: ['destination'],
          },
        },
      ],
    };
  }

  // ─── Tool Executor ────────────────────────────────────────────────────────
  async callTool(
    name: string,
    args: Record<string, unknown>,
  ): Promise<unknown> {
    switch (name) {
      case 'add_traveler':
        return this.handleAddTraveler(args as unknown as AddTravelerArgs);

      case 'list_travelers':
        return this.handleListTravelers();

      case 'get_travelers_by_destination':
        return this.handleGetByDestination(
          args as unknown as GetByDestinationArgs,
        );

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  // ─── Private Handlers ─────────────────────────────────────────────────────

  private async handleAddTraveler(args: AddTravelerArgs): Promise<unknown> {
    const dto: CreateTravelerDto = {
      name: args.name,
      email: args.email,
      phone: args.phone,
      passportNumber: args.passportNumber,
      destination: args.destination,
    };

    const traveler = await this.travelService.addTraveler(dto);

    return {
      content: [
        {
          type: 'text',
          text: `Traveler "${traveler.name}" added successfully with ID: ${traveler.id}`,
        },
      ],
      traveler,
    };
  }

  private async handleListTravelers(): Promise<unknown> {
    const travelers = await this.travelService.listTravelers();

    return {
      content: [
        {
          type: 'text',
          text:
            travelers.length > 0
              ? `Found ${travelers.length} traveler(s)`
              : 'No travelers found',
        },
      ],
      travelers,
      total: travelers.length,
    };
  }

  private async handleGetByDestination(
    args: GetByDestinationArgs,
  ): Promise<unknown> {
    const travelers = await this.travelService.getTravelersByDestination(
      args.destination,
    );

    return {
      content: [
        {
          type: 'text',
          text:
            travelers.length > 0
              ? `Found ${travelers.length} traveler(s) going to "${args.destination}"`
              : `No travelers found for destination: "${args.destination}"`,
        },
      ],
      travelers,
      destination: args.destination,
      total: travelers.length,
    };
  }
}
