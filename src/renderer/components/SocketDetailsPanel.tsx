import React from 'react';
import { AppNetworkInfo } from '../../types/network';
import { 
  X, 
  Cpu, 
  Link, 
  Radio
} from 'lucide-react';
import AppIcon from './AppIcon';

interface Props {
  app: AppNetworkInfo;
  onClose: () => void;
}

const SocketDetailsPanel: React.FC<Props> = ({ app, onClose }) => {
  return (
    <div className="socket-details-panel">
      <div className="panel-header">
        <div className="panel-header-content">
          <AppIcon appName={app.appName} size={20} />
          <div className="panel-header-text">
            <h2>{app.appName}</h2>
            <div className="panel-header-subtitle">Socket Details</div>
          </div>
        </div>
        <button className="close-button" onClick={onClose}>
          <X />
        </button>
      </div>

      <div className="panel-summary">
        <div className="summary-card">
          <div className="summary-card-label">
            <Cpu size={14} />
            PIDs
          </div>
          <div className="summary-card-value">{app.pids.join(', ')}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">
            <Link size={14} />
            Total Connections
          </div>
          <div className="summary-card-value">{app.connections.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">
            <Radio size={14} />
            Listening Ports
          </div>
          <div className="summary-card-value ports">
            {app.listeningPorts.join(', ') || 'None'}
          </div>
        </div>
      </div>

      <div className="socket-table-container">
        <table className="socket-details-table">
          <thead>
            <tr>
              <th>PID</th>
              <th>Protocol</th>
              <th>Local Address</th>
              <th>Local Port</th>
              <th>Remote Address</th>
              <th>Remote Port</th>
              <th>State</th>
              <th>Interface</th>
            </tr>
          </thead>
          <tbody>
            {app.connections.map((conn, index) => (
              <tr key={`${conn.key}-${index}`}>
                <td className="address">{conn.pid}</td>
                <td>
                  <span className="protocol-badge">{conn.protocol}</span>
                </td>
                <td className="address">{conn.localAddress}</td>
                <td className="ports">{conn.localPort}</td>
                <td className="address">{conn.remoteAddress || '-'}</td>
                <td className="ports">{conn.remotePort || '-'}</td>
                <td>
                  <span className={`state state-${(conn.state || '').toLowerCase()}`}>
                    {conn.state || '-'}
                  </span>
                </td>
                <td className="address">{conn.interface}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SocketDetailsPanel;
