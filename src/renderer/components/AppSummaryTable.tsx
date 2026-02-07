import React, { useState, useMemo } from 'react';
import { AppNetworkInfo } from '../../types/network';
import { 
  ChevronUp, 
  ChevronDown, 
  Inbox
} from 'lucide-react';
import AppIcon from './AppIcon';

interface Props {
  apps: AppNetworkInfo[];
  onSelectApp: (app: AppNetworkInfo) => void;
}

type SortField = 'appName' | 'connections';
type SortDirection = 'asc' | 'desc';

const AppSummaryTable: React.FC<Props> = ({ apps, onSelectApp }) => {
  const [sortField, setSortField] = useState<SortField>('appName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedApps = useMemo(() => {
    const sorted = [...apps];
    sorted.sort((a, b) => {
      let comparison = 0;

      if (sortField === 'appName') {
        comparison = a.appName.localeCompare(b.appName);
      } else if (sortField === 'connections') {
        comparison = a.connections.length - b.connections.length;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [apps, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIndicator = (field: SortField) => {
    if (sortField !== field) return null;
    return (
      <span className="sort-indicator">
        {sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </span>
    );
  };

  return (
    <div className="table-container">
      <table className="app-summary-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('appName')} className="sortable">
              App Name{getSortIndicator('appName')}
            </th>
            <th>PIDs</th>
            <th onClick={() => handleSort('connections')} className="sortable">
              Connections{getSortIndicator('connections')}
            </th>
            <th>Listening</th>
            <th>Ports</th>
            <th>Interfaces</th>
            <th>Protocols</th>
          </tr>
        </thead>
        <tbody>
          {sortedApps.map((app) => (
            <tr
              key={app.appName}
              onClick={() => onSelectApp(app)}
              className="app-row"
            >
              <td>
                <div className="app-name-cell">
                  <AppIcon appName={app.appName} size={16} />
                  <span className="app-name">{app.appName}</span>
                </div>
              </td>
              <td>
                <span className="address">
                  {app.pids.length > 1
                    ? `${app.pids[0]} +${app.pids.length - 1}`
                    : app.pids[0]}
                </span>
              </td>
              <td>
                <span className="connection-count">{app.connections.length}</span>
              </td>
              <td>
                <span className="listening-count">{app.listeningPorts.length}</span>
              </td>
              <td className="ports">
                {app.ports.slice(0, 5).join(', ')}
                {app.ports.length > 5 && ` +${app.ports.length - 5}`}
              </td>
              <td className="address">{app.interfaces.slice(0, 3).join(', ')}</td>
              <td>
                {app.protocols.map((proto) => (
                  <span key={proto} className="protocol-badge">{proto}</span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {sortedApps.length === 0 && (
        <div className="empty-state">
          <Inbox size={48} />
          <span className="empty-state-text">No apps found matching your search</span>
        </div>
      )}
    </div>
  );
};

export default AppSummaryTable;
