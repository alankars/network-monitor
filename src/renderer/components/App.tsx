import React, { useState, useEffect, useMemo } from 'react';
import { NetworkSnapshot, AppNetworkInfo } from '../../types/network';
import AppSummaryTable from './AppSummaryTable';
import SocketDetailsPanel from './SocketDetailsPanel';
import {
  Activity,
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  Layers,
  Clock,
  Radio,
  Filter,
  Sun,
  Moon
} from 'lucide-react';
import './App.css';

const App: React.FC = () => {
  const [snapshot, setSnapshot] = useState<NetworkSnapshot | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<AppNetworkInfo | null>(null);
  const [showOnlyListening, setShowOnlyListening] = useState(false);
  const [refreshRate, setRefreshRate] = useState(2000);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    // Check localStorage for saved preference
    const saved = localStorage.getItem('theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    // Check if networkAPI is available
    if (!window.networkAPI) {
      console.error('window.networkAPI is not available! Preload script may not have loaded.');
      return;
    }

    console.log('window.networkAPI is available:', Object.keys(window.networkAPI));

    // Subscribe to updates
    window.networkAPI.subscribe((newSnapshot) => {
      setSnapshot(newSnapshot);
    });

    // Initial fetch
    window.networkAPI.getSnapshot().then(setSnapshot);

    // Cleanup
    return () => {
      window.networkAPI.unsubscribe();
    };
  }, []);

  // Filter apps based on search query and showOnlyListening
  const filteredApps = useMemo(() => {
    if (!snapshot) return [];

    let apps = snapshot.apps;

    // Apply listening filter
    if (showOnlyListening) {
      apps = apps
        .map((app) => ({
          ...app,
          connections: app.connections.filter(
            (conn) => conn.state === 'LISTEN' || conn.state === undefined
          ),
        }))
        .filter((app) => app.connections.length > 0);
    }

    // Apply search filter
    if (searchQuery.trim() === '') {
      return apps;
    }

    const query = searchQuery.toLowerCase();

    return apps.filter((app) => {
      // Match app name
      if (app.appName.toLowerCase().includes(query)) {
        return true;
      }

      // Match port numbers
      if (app.ports.some((port) => port.toString().includes(query))) {
        return true;
      }

      return false;
    });
  }, [snapshot, searchQuery, showOnlyListening]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleAppSelect = (app: AppNetworkInfo) => {
    setSelectedApp(app);
  };

  const handleRefreshRateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRate = parseInt(e.target.value, 10);
    setRefreshRate(newRate);
    window.networkAPI.setRefreshRate(newRate);
  };

  const handleExport = async () => {
    if (snapshot) {
      try {
        await window.networkAPI.exportJSON(snapshot);
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-title">
          <div className="header-icon">
            <Activity />
          </div>
          <h1>Network Monitor</h1>
        </div>
        <div className="header-controls">
          {snapshot?.status.hasPermissionIssues && (
            <div className="permission-warning">
              <AlertTriangle />
              Some connections may be hidden due to macOS permissions
            </div>
          )}
          <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="toolbar">
        <div className="search-container">
          <span className="search-icon">
            <Search />
          </span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by app name or port..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>

        <label className="checkbox-label">
          <Filter size={16} />
          <input
            type="checkbox"
            checked={showOnlyListening}
            onChange={(e) => setShowOnlyListening(e.target.checked)}
          />
          LISTEN only
        </label>

        <div className="refresh-rate">
          <label>
            <RefreshCw size={16} />
            Refresh:
          </label>
          <select value={refreshRate} onChange={handleRefreshRateChange}>
            <option value="1000">1s</option>
            <option value="2000">2s</option>
            <option value="5000">5s</option>
          </select>
        </div>

        <button className="export-button" onClick={handleExport} disabled={!snapshot}>
          <Download size={16} />
          Export JSON
        </button>
      </div>

      <div className="content">
        <div className="left-panel">
          <AppSummaryTable apps={filteredApps} onSelectApp={handleAppSelect} />
        </div>

        {selectedApp && (
          <div className="right-panel">
            <SocketDetailsPanel app={selectedApp} onClose={() => setSelectedApp(null)} />
          </div>
        )}
      </div>

      {snapshot && (
        <footer className="app-footer">
          <div className="footer-stats">
            <div className="footer-stat">
              <Layers size={14} />
              <span>Apps:</span>
              <span className="footer-stat-value">{filteredApps.length}</span>
            </div>
            <div className="footer-stat">
              <Radio size={14} />
              <span>Connections:</span>
              <span className="footer-stat-value">
                {filteredApps.reduce((sum, app) => sum + app.connections.length, 0)}
              </span>
            </div>
          </div>
          <div className="footer-timestamp">
            <Clock size={14} />
            <span>Updated: {new Date(snapshot.timestamp).toLocaleTimeString()}</span>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
