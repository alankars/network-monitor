import { parseIfconfig, resolveInterface } from '../collectors/ifconfig-collector';
import { InterfaceInfo } from '../../types/network';

describe('ifconfig-collector', () => {
  describe('parseIfconfig', () => {
    it('should parse basic interface information', () => {
      const output = `lo0: flags=8049<UP,LOOPBACK,RUNNING,MULTICAST> mtu 16384
\toptions=1203<RXCSUM,TXCSUM,TXSTATUS,SW_TIMESTAMP>
\tinet 127.0.0.1 netmask 0xff000000
\tinet6 ::1 prefixlen 128
\tinet6 fe80::1%lo0 prefixlen 64 scopeid 0x1
en0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500
\toptions=6463<RXCSUM,TXCSUM,TSO4,TSO6,CHANNEL_IO,PARTIAL_CSUM,ZEROINVERT_CSUM>
\tether aa:bb:cc:dd:ee:ff
\tinet 192.168.1.100 netmask 0xffffff00 broadcast 192.168.1.255
\tinet6 fe80::1234:5678%en0 prefixlen 64 secured scopeid 0x4`;

      const interfaces = parseIfconfig(output);

      expect(interfaces).toHaveLength(2);

      const lo0 = interfaces.find((i) => i.name === 'lo0');
      expect(lo0).toBeDefined();
      expect(lo0?.ipv4Addresses).toContain('127.0.0.1');
      expect(lo0?.ipv6Addresses).toContain('::1');

      const en0 = interfaces.find((i) => i.name === 'en0');
      expect(en0).toBeDefined();
      expect(en0?.ipv4Addresses).toContain('192.168.1.100');
    });

    it('should handle interfaces with no IP addresses', () => {
      const output = `gif0: flags=8010<POINTOPOINT,MULTICAST> mtu 1280
stf0: flags=0<> mtu 1280`;

      const interfaces = parseIfconfig(output);

      expect(interfaces).toHaveLength(2);
      expect(interfaces[0].name).toBe('gif0');
      expect(interfaces[0].ipv4Addresses).toHaveLength(0);
      expect(interfaces[1].name).toBe('stf0');
    });
  });

  describe('resolveInterface', () => {
    const mockInterfaces: InterfaceInfo[] = [
      {
        name: 'lo0',
        ipv4Addresses: ['127.0.0.1'],
        ipv6Addresses: ['::1'],
      },
      {
        name: 'en0',
        ipv4Addresses: ['192.168.1.100'],
        ipv6Addresses: ['fe80::1234'],
      },
    ];

    it('should resolve loopback addresses', () => {
      expect(resolveInterface('127.0.0.1', mockInterfaces)).toBe('lo0');
      expect(resolveInterface('::1', mockInterfaces)).toBe('lo0');
    });

    it('should resolve any/all addresses', () => {
      expect(resolveInterface('0.0.0.0', mockInterfaces)).toBe('Any');
      expect(resolveInterface('::', mockInterfaces)).toBe('Any');
      expect(resolveInterface('*', mockInterfaces)).toBe('Any');
    });

    it('should resolve specific interface addresses', () => {
      expect(resolveInterface('192.168.1.100', mockInterfaces)).toBe('en0');
    });

    it('should return Unknown for unmatched addresses', () => {
      expect(resolveInterface('10.0.0.1', mockInterfaces)).toBe('Unknown');
    });
  });
});
