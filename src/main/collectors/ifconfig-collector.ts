import { execFile } from 'child_process';
import { promisify } from 'util';
import { InterfaceInfo } from '../../types/network';

const execFileAsync = promisify(execFile);

/**
 * Parse ifconfig output to extract interface information
 */
export async function collectInterfaces(): Promise<InterfaceInfo[]> {
  try {
    const { stdout } = await execFileAsync('ifconfig');
    return parseIfconfig(stdout);
  } catch (error) {
    console.error('Error collecting interfaces:', error);
    return [];
  }
}

/**
 * Parse ifconfig output
 */
export function parseIfconfig(output: string): InterfaceInfo[] {
  const interfaces: InterfaceInfo[] = [];
  const lines = output.split('\n');
  let currentInterface: InterfaceInfo | null = null;

  for (const line of lines) {
    // New interface starts without leading whitespace
    if (line.length > 0 && !line.startsWith('\t') && !line.startsWith(' ')) {
      // Save previous interface
      if (currentInterface) {
        interfaces.push(currentInterface);
      }

      // Start new interface
      const match = line.match(/^(\S+):/);
      if (match) {
        currentInterface = {
          name: match[1],
          ipv4Addresses: [],
          ipv6Addresses: [],
        };
      }
    } else if (currentInterface) {
      // Parse inet (IPv4) lines
      const inet4Match = line.match(/inet\s+(\d+\.\d+\.\d+\.\d+)/);
      if (inet4Match) {
        currentInterface.ipv4Addresses.push(inet4Match[1]);
      }

      // Parse inet6 (IPv6) lines
      const inet6Match = line.match(/inet6\s+([a-fA-F0-9:]+)/);
      if (inet6Match) {
        currentInterface.ipv6Addresses.push(inet6Match[1]);
      }
    }
  }

  // Save last interface
  if (currentInterface) {
    interfaces.push(currentInterface);
  }

  return interfaces;
}

/**
 * Resolve which interface a local address belongs to
 */
export function resolveInterface(
  localAddress: string,
  interfaces: InterfaceInfo[]
): string {
  // Handle loopback
  if (localAddress === '127.0.0.1' || localAddress === '::1') {
    return 'lo0';
  }

  // Handle any/all interfaces
  if (
    localAddress === '0.0.0.0' ||
    localAddress === '::' ||
    localAddress === '*'
  ) {
    return 'Any';
  }

  // Find matching interface
  for (const iface of interfaces) {
    if (
      iface.ipv4Addresses.includes(localAddress) ||
      iface.ipv6Addresses.includes(localAddress)
    ) {
      return iface.name;
    }
  }

  return 'Unknown';
}
