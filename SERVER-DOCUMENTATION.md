# Travel Agency — Backend MCP Server Documentation

## Overview

The backend is a NestJS application that acts as an **MCP (Model Context Protocol) server**. It exposes travel agency operations — adding travelers, listing them, searching by destination — as MCP tools that any MCP-compatible client can invoke via a single `POST /mcp/tools/call` endpoint.

- **Framework:** NestJS (Node.js + TypeScript)
- **Database:** MongoDB via Mongoose
- **API Docs:** Swagger at http://localhost:3000/api/docs
- **Server port:** 3000
- **Protocol:** MCP `2024-11-05`

---

## Project Structure

```
travel-agency-mcp/
├── src/
│   ├── main.ts                       ← Bootstrap, CORS, Swagger, port 3000
│   ├── app.module.ts                 ← Root module, MongoDB connection
│   └── travel/
│       ├── travel.module.ts          ← Feature module wiring
│       ├── travel.controller.ts      ← REST endpoints (/travel/*)
│       ├── travel.service.ts         ← MongoDB business logic
│       ├── travel-mcp.controller.ts  ← MCP endpoints (/mcp/*)
│       ├── travel-mcp.service.ts     ← MCP tool routing & handlers
│       ├── traveler.schema.ts        ← Mongoose schema definition
│       └── travel.types.ts          ← Shared TypeScript interfaces & DTOs
```

---

## Module Architecture

```
AppModule
└── TravelModule
    ├── TravelController           ← REST API  (/travel/*)
    ├── TravelService              ← MongoDB operations
    ├── TravelMcpController        ← MCP API   (/mcp/*)
    └── TravelMcpService           ← MCP tool routing (uses TravelService)
```

`TravelMcpService` wraps `TravelService` — it does not touch MongoDB directly. All DB work goes through `TravelService`.

---

## MCP Endpoints

### `GET /mcp/initialize`

MCP handshake. Returns server identity and capabilities.

**Response:**
```json
{
  "protocolVersion": "2024-11-05",
  "capabilities": {
    "tools": { "listChanged": false }
  },
  "serverInfo": {
    "name": "travel-agency-mcp-server",
    "version": "1.0.0"
  }
}
```

---

### `GET /mcp/tools`

Returns all available tools with their input schemas. MCP clients use this to discover what they can call.

**Response:**
```json
{
  "tools": [
    {
      "name": "add_traveler",
      "description": "Adds a new traveler...",
      "inputSchema": {
        "type": "object",
        "properties": { ... },
        "required": ["name", "email", "phone", "passportNumber", "destination"]
      }
    },
    ...
  ]
}
```

---

### `POST /mcp/tools/call`

**The core MCP endpoint.** Receives a tool name and arguments, executes the tool, returns the result.

**Request body:**
```json
{
  "name": "add_traveler",
  "arguments": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1-555-0100",
    "passportNumber": "P1234567",
    "destination": "Paris, France"
  }
}
```

**Response:**
```json
{
  "content": [{ "type": "text", "text": "Traveler \"John Doe\" added successfully with ID: abc123" }],
  "traveler": {
    "id": "abc123",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1-555-0100",
    "passportNumber": "P1234567",
    "destination": "Paris, France",
    "createdAt": "2026-03-02T10:00:00.000Z"
  }
}
```

---

## Available MCP Tools

### `add_traveler`

Registers a new traveler in the system.

| Argument | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | Full name of the traveler |
| `email` | string | Yes | Email address (must be unique) |
| `phone` | string | Yes | Phone number |
| `passportNumber` | string | Yes | Passport number |
| `destination` | string | Yes | Travel destination (e.g. Paris, France) |

**Returns:** `{ content, traveler }`

---

### `list_travelers`

Returns all registered travelers.

| Argument | Type | Required | Description |
|---|---|---|---|
| *(none)* | — | — | No arguments needed |

**Returns:** `{ content, travelers[], total }`

---

### `get_travelers_by_destination`

Finds travelers going to a specific destination. Uses case-insensitive regex match.

| Argument | Type | Required | Description |
|---|---|---|---|
| `destination` | string | Yes | Destination to filter by (e.g. Paris, Tokyo) |

**Returns:** `{ content, travelers[], total, destination }`

---

## MCP Response Format

All tool responses follow this consistent shape:

```typescript
{
  content: [{ type: 'text', text: string }],  // human-readable result message
  travelers?: Traveler[],                      // present in list/search results
  traveler?: Traveler,                         // present in add result
  total?: number,                              // count of results
  destination?: string                         // echoed back in search results
}
```

---

## REST Endpoints (Legacy)

These are the original REST endpoints. The MCP layer wraps the same service underneath.

| Method | Endpoint | Action |
|---|---|---|
| `POST` | `/travel/travelers` | Add a new traveler |
| `GET` | `/travel/travelers` | List all travelers |
| `GET` | `/travel/travelers/:id` | Get traveler by ID |
| `GET` | `/travel/travelers/destination/:dest` | Filter by destination |

---

## Business Logic — `TravelService`

**File:** `src/travel/travel.service.ts`

All MongoDB interactions happen here.

| Method | Operation | Details |
|---|---|---|
| `addTraveler(dto)` | `Model.create(dto)` | Inserts new document |
| `listTravelers()` | `Model.find()` | Returns all travelers |
| `getTraveler(id)` | `Model.findById(id)` | Returns single traveler or throws `NotFoundException` |
| `getTravelersByDestination(dest)` | `Model.find({ destination: { $regex, $options: 'i' } })` | Case-insensitive partial match |

---

## MongoDB Schema

**File:** `src/travel/traveler.schema.ts`

- **Database:** `travel-app`
- **Collection:** `travelers`
- **Connection:** `mongodb://localhost:27017/travel-app`

| Field | Type | Constraints |
|---|---|---|
| `name` | String | Required |
| `email` | String | Required, unique |
| `phone` | String | Required |
| `passportNumber` | String | Required |
| `destination` | String | Required |
| `createdAt` | Date | Auto (timestamps: true) |
| `updatedAt` | Date | Auto (timestamps: true) |

---

## TypeScript Types

**File:** `src/travel/travel.types.ts`

```typescript
interface Traveler {
  id: string;
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  destination: string;
  createdAt: string;
}

interface CreateTravelerDto {
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  destination: string;
}
```

---

## Tool Routing — `TravelMcpService`

**File:** `src/travel/travel-mcp.service.ts`

```
callTool(name, args)
    ├── 'add_traveler'                 → handleAddTraveler(args)
    ├── 'list_travelers'               → handleListTravelers()
    └── 'get_travelers_by_destination' → handleGetByDestination(args)
```

Unknown tool names throw: `Error: Unknown tool: <name>`

---

## CORS Configuration

Configured in `main.ts` to allow the frontend:

```typescript
app.enableCors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

---

## Running the Server

### Prerequisites
- Node.js 18+
- MongoDB running on port `27017`

### Start MongoDB (macOS via Homebrew)
```bash
brew services start mongodb-community
```

### Install & Start

```bash
cd travel-agency-mcp
npm install
npm run start:dev     # development with watch mode
# or
npm run start         # production start
```

- Server: **http://localhost:3000**
- Swagger UI: **http://localhost:3000/api/docs**
