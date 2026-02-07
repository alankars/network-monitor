import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface LsofRecord {
  command: string;
  pid: number;
  user: string;
  protocol: 'TCP' | 'UDP';
  localAddress: string;
  localPort: number;
  remoteAddress?: string;
  remotePort?: number;
  state?: string;
}

/**
 * Parse a single lsof output line
 * Example line formats:
 * node      1234 user   10u  IPv4 0x1234      0t0  TCP 127.0.0.1:3000 (LISTEN)
 * node      1234 user   11u  IPv4 0x1234      0t0  TCP 127.0.0.1:3000->192.168.1.5:54321 (ESTABLISHED)
 * Spotify   5678 user   12u  IPv4 0x5678      0t0  UDP *:57621
 */
function parseLsofLine(line: string): LsofRecord | null {
  // Skip header line
  if (line.startsWith('COMMAND')) {
    return null;
  }

  const parts = line.trim().split(/\s+/);
  if (parts.length < 9) {
    return null;
  }

  const command = parts[0];
  const pid = parseInt(parts[1], 10);
  const user = parts[2];
  const protocol = parts[7] as 'TCP' | 'UDP';

  if (!['TCP', 'UDP'].includes(protocol)) {
    return null;
  }

  // Parse the name field (e.g., "127.0.0.1:3000" or "127.0.0.1:3000->192.168.1.5:54321")
  const nameField = parts[8];
  let state: string | undefined;

  // Check if there's a state in parentheses
  if (parts.length > 9 && parts[9].startsWith('(')) {
    state = parts[9].replace(/[()]/g, '');
  }

  // Parse local and remote endpoints
  const endpoints = nameField.split('->');
  const localEndpoint = endpoints[0];
  const remoteEndpoint = endpoints.length > 1 ? endpoints[1] : undefined;

  // Parse local address and port
  const localParts = localEndpoint.split(':');
  if (localParts.length < 2) {
    return null;
  }

  const localPort = parseInt(localParts[localParts.length - 1], 10);
  if (isNaN(localPort)) {
    return null;
  }

  // Handle IPv6 addresses in brackets like [::1]:8080
  let localAddress: string;
  if (localEndpoint.startsWith('[')) {
    const bracketEnd = localEndpoint.indexOf(']');
    localAddress = localEndpoint.substring(1, bracketEnd);
  } else {
    localAddress = localParts.slice(0, -1).join(':') || '*';
  }

  // Parse remote address and port if present
  let remoteAddress: string | undefined;
  let remotePort: number | undefined;

  if (remoteEndpoint) {
    const remoteParts = remoteEndpoint.split(':');
    if (remoteParts.length >= 2) {
      remotePort = parseInt(remoteParts[remoteParts.length - 1], 10);
      if (!isNaN(remotePort)) {
        if (remoteEndpoint.startsWith('[')) {
          const bracketEnd = remoteEndpoint.indexOf(']');
          remoteAddress = remoteEndpoint.substring(1, bracketEnd);
        } else {
          remoteAddress = remoteParts.slice(0, -1).join(':');
        }
      }
    }
  }

  return {
    command,
    pid,
    user,
    protocol,
    localAddress,
    localPort,
    remoteAddress,
    remotePort,
    state,
  };
}

/**
 * Collect TCP connections
 */
async function collectTCP(): Promise<LsofRecord[]> {
  try {
    const { stdout } = await execFileAsync('lsof', ['-nP', '-iTCP']);
    const lines = stdout.split('\n');
    const records: LsofRecord[] = [];

    for (const line of lines) {
      const record = parseLsofLine(line);
      if (record) {
        records.push(record);
      }
    }

    return records;
  } catch (error) {
    console.error('Error collecting TCP connections:', error);
    return [];
  }
}

/**
 * Collect UDP connections
 */
async function collectUDP(): Promise<LsofRecord[]> {
  try {
    const { stdout } = await execFileAsync('lsof', ['-nP', '-iUDP']);
    const lines = stdout.split('\n');
    const records: LsofRecord[] = [];

    for (const line of lines) {
      const record = parseLsofLine(line);
      if (record) {
        records.push(record);
      }
    }

    return records;
  } catch (error) {
    console.error('Error collecting UDP connections:', error);
    return [];
  }
}

/**
 * Collect all socket connections using lsof
 */
export async function collectSockets(): Promise<{
  records: LsofRecord[];
  hasPermissionIssues: boolean;
  errorMessage?: string;
}> {
  try {
    const [tcpRecords, udpRecords] = await Promise.all([collectTCP(), collectUDP()]);
    const allRecords = [...tcpRecords, ...udpRecords];

    // Detect permission issues (if we get very few results, might be permissions)
    const hasPermissionIssues = allRecords.length === 0;

    return {
      records: allRecords,
      hasPermissionIssues,
    };
  } catch (error) {
    return {
      records: [],
      hasPermissionIssues: true,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Generate unique key for socket connection (for diffing)
 */
export function generateSocketKey(record: LsofRecord): string {
  return `${record.pid}-${record.protocol}-${record.localAddress}:${record.localPort}-${
    record.remoteAddress || ''
  }:${record.remotePort || ''}-${record.state || ''}`;
}
