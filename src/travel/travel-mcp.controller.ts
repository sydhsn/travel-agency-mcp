import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TravelMcpService } from './travel-mcp.service';

// ─── DTO Types ────────────────────────────────────────────────────────────────
interface CallToolBody {
  name: string;
  arguments?: Record<string, unknown>;
}

// ─── Controller ───────────────────────────────────────────────────────────────
@ApiTags('mcp')
@Controller('mcp')
export class TravelMcpController {
  constructor(private readonly mcpService: TravelMcpService) {}

  // GET /mcp/initialize
  @Get('initialize')
  @ApiOperation({
    summary: 'MCP handshake — returns server info and capabilities',
  })
  @ApiResponse({ status: 200, description: 'Server initialized successfully' })
  initialize() {
    return this.mcpService.initialize();
  }

  // GET /mcp/tools
  @Get('tools')
  @ApiOperation({ summary: 'List all available MCP tools' })
  @ApiResponse({ status: 200, description: 'Returns list of available tools' })
  listTools(): any {
    return this.mcpService.listTools();
  }

  // POST /mcp/tools/call
  @Post('tools/call')
  @ApiOperation({ summary: 'Execute an MCP tool by name' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: {
          type: 'string',
          enum: [
            'add_traveler',
            'list_travelers',
            'get_travelers_by_destination',
          ],
          example: 'add_traveler',
        },
        arguments: {
          type: 'object',
          example: {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+1-555-0100',
            passportNumber: 'P1234567',
            destination: 'Paris, France',
          },
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Tool executed successfully' })
  @ApiResponse({ status: 400, description: 'Tool name is required' })
  @ApiResponse({ status: 422, description: 'Tool execution failed' })
  async callTool(@Body() body: CallToolBody) {
    if (!body.name) {
      throw new HttpException('Tool name is required', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.mcpService.callTool(body.name, body.arguments ?? {});
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      throw new HttpException(
        { error: message, tool: body.name },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
  }

  // GET /mcp/health
  @Get('health')
  @ApiOperation({ summary: 'MCP server health check' })
  @ApiResponse({ status: 200, description: 'Server is healthy' })
  health() {
    return {
      status: 'ok',
      server: 'travel-agency-mcp-server',
      timestamp: new Date().toISOString(),
    };
  }
}
