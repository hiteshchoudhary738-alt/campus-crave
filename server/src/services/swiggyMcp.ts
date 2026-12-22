// Swiggy MCP Integration Service Layer
// Rules:
// - Never invent MCP tool names or fabricate live Swiggy responses.
// - Clearly indicate whether a result is live, mocked, or simulated.
// - Provide graceful fallback when MCP service is unavailable.

export type McpResultSource = 'live_mcp' | 'simulated_fallback';

export interface McpStatusResponse {
  connected: boolean;
  source: McpResultSource;
  message: string;
  capabilities: string[];
}

export interface McpDiscoveryItem {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  etaMins: number;
  source: McpResultSource;
  note: string;
}

const SIMULATED_SWIGGY_FALLBACK: McpDiscoveryItem[] = [
  {
    id: 'sim-swiggy-1',
    name: 'The Biryani House (Demo)',
    cuisine: 'North Indian · Biryani',
    rating: 4.7,
    etaMins: 25,
    source: 'simulated_fallback',
    note: 'Simulated campus listing (Swiggy MCP server not connected)',
  },
  {
    id: 'sim-swiggy-2',
    name: 'Crust & Co. (Demo)',
    cuisine: 'Pizza · Italian',
    rating: 4.5,
    etaMins: 22,
    source: 'simulated_fallback',
    note: 'Simulated campus listing (Swiggy MCP server not connected)',
  },
  {
    id: 'sim-swiggy-3',
    name: 'Ghar Ka Khana (Demo)',
    cuisine: 'Indian · Thalis',
    rating: 4.6,
    etaMins: 22,
    source: 'simulated_fallback',
    note: 'Simulated campus listing (Swiggy MCP server not connected)',
  },
];

export class SwiggyMcpService {
  private readonly mcpEndpoint = process.env.SWIGGY_MCP_URL ?? '';

  getStatus(): McpStatusResponse {
    if (!this.mcpEndpoint) {
      return {
          connected: false,
          source: 'simulated_fallback',
          message:'MCP endpoint configured, but connectivity and integration are not verified.',
          capabilities: ['restaurant_discovery (unverified)', 'menu_discovery (unverified)', 'delivery_eta_estimation (unverified)',],
      }
    }
    return {
      connected: true,
      source: 'live_mcp',
      message: 'Connected to configured Swiggy MCP endpoint.',
      capabilities: ['restaurant_discovery', 'menu_discovery', 'delivery_eta_estimation'],
    };
  }

  async discoverRestaurants(campusCode = 'RGIPT'): Promise<{
    source: McpResultSource;
    campusCode: string;
    items: McpDiscoveryItem[];
  }> {
    if (!this.mcpEndpoint) {
      return {
        source: 'simulated_fallback',
        campusCode,
        items: SIMULATED_SWIGGY_FALLBACK,
      };
    }

    try {
      const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 3000);

let res: Response;

try {
  res = await fetch(
    `${this.mcpEndpoint}/discover?campus=${encodeURIComponent(campusCode)}`,
    {
      signal: controller.signal,
    }
  );
} finally {
  clearTimeout(timeout);
}

      if (!res.ok) {
        throw new Error(`MCP endpoint returned ${res.status}`);
      }

      const data = (await res.json()) as { items?: McpDiscoveryItem[] };
      return {
        source: 'live_mcp',
        campusCode,
        items: data.items ?? [],
      };
    } catch (error) {
  console.error(
    'Swiggy MCP request failed. Using simulated fallback:',
    error instanceof Error ? error.message : error
  );

  return {
    source: 'simulated_fallback',
    campusCode,
    items: SIMULATED_SWIGGY_FALLBACK,
  };
}
  }
}

export const swiggyMcpService = new SwiggyMcpService();
