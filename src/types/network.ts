// Network socket data types
export interface SocketConnection {
  key: string; // unique key for diffing
  command: string; // process name
  pid: number;
  user: string;
  protocol: 'TCP' | 'UDP';
  localAddress: string;
  localPort: number;
  remoteAddress?: string;
  remotePort?: number;
  state?: string; // LISTEN, ESTABLISHED, etc.
  interface: string; // en0, lo0, etc.
}

// Aggregated data per application
export interface AppNetworkInfo {
  appName: string;
  pids: number[];
  connections: SocketConnection[];
  listeningPorts: number[];
  ports: number[]; // all unique ports
  interfaces: string[]; // unique interfaces
  protocols: string[]; // TCP/UDP
}

// Network snapshot sent to renderer
export interface NetworkSnapshot {
  timestamp: number;
  apps: AppNetworkInfo[];
  status: {
    hasPermissionIssues: boolean;
    errorMessage?: string;
  };
}

// Interface info from ifconfig
export interface InterfaceInfo {
  name: string;
  ipv4Addresses: string[];
  ipv6Addresses: string[];
}

// IPC channels
export const IPC_CHANNELS = {
  GET_SNAPSHOT: 'network:getSnapshot',
  SUBSCRIBE: 'network:subscribe',
  UNSUBSCRIBE: 'network:unsubscribe',
  SET_REFRESH_RATE: 'network:setRefreshRate',
  GET_STATUS: 'network:getStatus',
  SNAPSHOT_UPDATE: 'network:snapshotUpdate',
  EXPORT_JSON: 'network:exportJSON',
} as const;

// IPC API exposed to renderer
export interface NetworkAPI {
  getSnapshot: () => Promise<NetworkSnapshot>;
  subscribe: (callback: (snapshot: NetworkSnapshot) => void) => void;
  unsubscribe: () => void;
  setRefreshRate: (rateMs: number) => void;
  getStatus: () => Promise<{ hasPermissionIssues: boolean; errorMessage?: string }>;
  exportJSON: (data: NetworkSnapshot) => Promise<void>;
}

declare global {
  interface Window {
    networkAPI: NetworkAPI;
  }
}
