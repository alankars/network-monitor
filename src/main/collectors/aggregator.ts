import {
  SocketConnection,
  AppNetworkInfo,
  NetworkSnapshot,
  InterfaceInfo,
} from '../../types/network';
import {
  collectSockets,
  generateSocketKey,
  LsofRecord,
} from '../collectors/lsof-collector';
import {
  collectInterfaces,
  resolveInterface,
} from '../collectors/ifconfig-collector';

/**
 * Convert LsofRecord to SocketConnection with interface resolution
 */
function lsofRecordToSocketConnection(
  record: LsofRecord,
  interfaces: InterfaceInfo[]
): SocketConnection {
  const interfaceName = resolveInterface(record.localAddress, interfaces);

  return {
    key: generateSocketKey(record),
    command: record.command,
    pid: record.pid,
    user: record.user,
    protocol: record.protocol,
    localAddress: record.localAddress,
    localPort: record.localPort,
    remoteAddress: record.remoteAddress,
    remotePort: record.remotePort,
    state: record.state,
    interface: interfaceName,
  };
}

/**
 * Aggregate socket connections by application
 */
function aggregateByApp(connections: SocketConnection[]): AppNetworkInfo[] {
  const appMap = new Map<string, SocketConnection[]>();

  // Group by app name (command)
  for (const conn of connections) {
    const appName = conn.command;
    if (!appMap.has(appName)) {
      appMap.set(appName, []);
    }
    appMap.get(appName)!.push(conn);
  }

  // Convert to AppNetworkInfo
  const apps: AppNetworkInfo[] = [];
  for (const [appName, conns] of appMap.entries()) {
    const pids = Array.from(new Set(conns.map((c) => c.pid)));
    const ports = Array.from(new Set(conns.map((c) => c.localPort)));
    const listeningPorts = Array.from(
      new Set(
        conns
          .filter((c) => c.state === 'LISTEN' || c.state === undefined)
          .map((c) => c.localPort)
      )
    );
    const interfaces = Array.from(new Set(conns.map((c) => c.interface)));
    const protocols = Array.from(new Set(conns.map((c) => c.protocol)));

    apps.push({
      appName,
      pids,
      connections: conns,
      listeningPorts,
      ports,
      interfaces,
      protocols,
    });
  }

  // Sort by app name
  apps.sort((a, b) => a.appName.localeCompare(b.appName));

  return apps;
}

/**
 * Collect and aggregate network snapshot
 */
export async function collectNetworkSnapshot(): Promise<NetworkSnapshot> {
  try {
    // Collect in parallel
    const [socketResult, interfaces] = await Promise.all([
      collectSockets(),
      collectInterfaces(),
    ]);

    // Convert to SocketConnection with interface resolution
    const connections = socketResult.records.map((record) =>
      lsofRecordToSocketConnection(record, interfaces)
    );

    // Aggregate by app
    const apps = aggregateByApp(connections);

    return {
      timestamp: Date.now(),
      apps,
      status: {
        hasPermissionIssues: socketResult.hasPermissionIssues,
        errorMessage: socketResult.errorMessage,
      },
    };
  } catch (error) {
    console.error('Error collecting network snapshot:', error);
    return {
      timestamp: Date.now(),
      apps: [],
      status: {
        hasPermissionIssues: true,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

/**
 * Get mock data for development when commands fail
 */
export function getMockSnapshot(): NetworkSnapshot {
  return {
    timestamp: Date.now(),
    apps: [
      {
        appName: 'node',
        pids: [12345],
        listeningPorts: [3000, 5000],
        ports: [3000, 5000],
        interfaces: ['lo0', 'en0'],
        protocols: ['TCP'],
        connections: [
          {
            key: '12345-TCP-127.0.0.1:3000--:--LISTEN',
            command: 'node',
            pid: 12345,
            user: 'user',
            protocol: 'TCP',
            localAddress: '127.0.0.1',
            localPort: 3000,
            state: 'LISTEN',
            interface: 'lo0',
          },
          {
            key: '12345-TCP-0.0.0.0:5000--:--LISTEN',
            command: 'node',
            pid: 12345,
            user: 'user',
            protocol: 'TCP',
            localAddress: '0.0.0.0',
            localPort: 5000,
            state: 'LISTEN',
            interface: 'Any',
          },
        ],
      },
      {
        appName: 'Chrome',
        pids: [67890],
        listeningPorts: [],
        ports: [443, 80],
        interfaces: ['en0'],
        protocols: ['TCP'],
        connections: [
          {
            key: '67890-TCP-192.168.1.100:54321-93.184.216.34:443-ESTABLISHED',
            command: 'Chrome',
            pid: 67890,
            user: 'user',
            protocol: 'TCP',
            localAddress: '192.168.1.100',
            localPort: 54321,
            remoteAddress: '93.184.216.34',
            remotePort: 443,
            state: 'ESTABLISHED',
            interface: 'en0',
          },
        ],
      },
    ],
    status: {
      hasPermissionIssues: false,
    },
  };
}
