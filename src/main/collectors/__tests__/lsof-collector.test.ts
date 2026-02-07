import { generateSocketKey } from '../lsof-collector';
import { LsofRecord } from '../lsof-collector';

describe('lsof-collector', () => {
  describe('generateSocketKey', () => {
    it('should generate unique key for TCP LISTEN socket', () => {
      const record: LsofRecord = {
        command: 'node',
        pid: 12345,
        user: 'user',
        protocol: 'TCP',
        localAddress: '127.0.0.1',
        localPort: 3000,
        state: 'LISTEN',
      };

      const key = generateSocketKey(record);
      expect(key).toBe('12345-TCP-127.0.0.1:3000-:-LISTEN');
    });

    it('should generate unique key for TCP ESTABLISHED socket', () => {
      const record: LsofRecord = {
        command: 'Chrome',
        pid: 67890,
        user: 'user',
        protocol: 'TCP',
        localAddress: '192.168.1.100',
        localPort: 54321,
        remoteAddress: '93.184.216.34',
        remotePort: 443,
        state: 'ESTABLISHED',
      };

      const key = generateSocketKey(record);
      expect(key).toBe('67890-TCP-192.168.1.100:54321-93.184.216.34:443-ESTABLISHED');
    });

    it('should generate unique key for UDP socket', () => {
      const record: LsofRecord = {
        command: 'mDNSResponder',
        pid: 123,
        user: 'root',
        protocol: 'UDP',
        localAddress: '*',
        localPort: 5353,
      };

      const key = generateSocketKey(record);
      expect(key).toBe('123-UDP-*:5353-:--');
    });

    it('should handle missing optional fields', () => {
      const record: LsofRecord = {
        command: 'test',
        pid: 999,
        user: 'user',
        protocol: 'TCP',
        localAddress: '0.0.0.0',
        localPort: 8080,
      };

      const key = generateSocketKey(record);
      expect(key).toBe('999-TCP-0.0.0.0:8080-:--');
    });
  });
});
