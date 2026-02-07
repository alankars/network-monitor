# Network Monitor

A production-grade Electron desktop application for macOS (Apple Silicon) that monitors active network sockets and displays which applications and processes are using which ports on which interfaces.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Development](#development)
- [Building for Production](#building-for-production)
- [Testing](#testing)
- [Architecture](#architecture)
- [Troubleshooting](#troubleshooting)
- [API Reference](#api-reference)
- [License](#license)

## Features

### Core Functionality
- Real-time monitoring of network sockets (TCP and UDP)
- Grouped view by application/process
- Search by application name or port number
- Interface resolution (en0, lo0, utun*, bridge*, etc.)
- Filter to show only LISTEN sockets
- Export snapshots as JSON
- Configurable refresh rate (1s, 2s, 5s)
- Works without kernel extensions
- Permission detection and warnings

### User Interface
- Dark and light theme support with toggle button
- App-specific icons based on application type (browsers, databases, servers, dev tools, etc.)
- Color-coded icon backgrounds by category for easy visual identification
- Modern glassmorphism design with smooth animations
- Responsive layout with resizable panels
- Theme preference saved to localStorage

## UI Overview

The app displays:

- **App Summary Table**: Shows all applications using the network with connection counts, listening ports, and interfaces. Each app has a unique icon based on its category.
- **Socket Details Panel**: Click any app to see detailed socket information including protocol, addresses, ports, and connection state.
- **Search and Filter**: Real-time search by app name or port number with instant results.
- **Theme Toggle**: Switch between dark and light themes using the sun/moon button in the header.
- **Status Bar**: Shows last update time and connection counts.

## Requirements

- macOS 13+ (Ventura or later)
- Apple Silicon (arm64)
- Node.js 18+ (for development)
- npm 9+ (for development)

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd network-monitor

# Install dependencies
npm install

# Run in development mode
npm run dev
```

## Installation

### Prerequisites

1. Install Node.js 18+ from https://nodejs.org or via Homebrew:
   ```bash
   brew install node
   ```

2. Verify installation:
   ```bash
   node --version  # Should be 18.x or higher
   npm --version   # Should be 9.x or higher
   ```

### From Source

1. Clone or download this repository:
   ```bash
   git clone <repository-url>
   cd network-monitor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build and run:
   ```bash
   npm run dev
   ```

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development mode with hot reload |
| `npm run build` | Build for production |
| `npm run build:main` | Build only the main process |
| `npm run build:renderer` | Build only the renderer process |
| `npm run package` | Create distributable package |
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |

### Run in Development Mode

```bash
npm run dev
```

This will:

1. Compile the main process TypeScript files
2. Start the Vite dev server for the renderer process on port 3000
3. Watch for file changes and recompile automatically
4. Launch Electron with the application

### Project Structure

```
network-monitor/
├── src/
│   ├── main/                  # Electron main process
│   │   ├── collectors/        # Data collection modules
│   │   │   ├── lsof-collector.ts       # Parse lsof output
│   │   │   ├── ifconfig-collector.ts   # Parse ifconfig output
│   │   │   ├── aggregator.ts           # Aggregate and group data
│   │   │   └── __tests__/              # Unit tests
│   │   ├── main.ts            # Main entry point
│   │   └── preload.ts         # Preload script (IPC bridge)
│   ├── renderer/              # React UI
│   │   ├── components/
│   │   │   ├── App.tsx              # Main app component with theme management
│   │   │   ├── App.css              # Styles with dark/light theme support
│   │   │   ├── AppIcon.tsx          # App-specific icon component
│   │   │   ├── AppSummaryTable.tsx  # Network apps table
│   │   │   └── SocketDetailsPanel.tsx # Socket details view
│   │   ├── index.tsx
│   │   └── index.html
│   └── types/                 # TypeScript definitions
│       └── network.ts
├── dist/                      # Compiled output (generated)
├── release/                   # Distribution packages (generated)
├── package.json
├── tsconfig.json              # Base TypeScript config
├── tsconfig.main.json         # Main process TypeScript config
├── tsconfig.renderer.json     # Renderer TypeScript config
├── vite.config.ts             # Vite bundler config
├── jest.config.js             # Test configuration
├── LICENSE
└── README.md
```

## Building for Production

### Step 1: Build the Application

```bash
npm run build
```

This compiles both the main and renderer processes to the `dist/` directory:
- Main process TypeScript is compiled to JavaScript
- Renderer React app is bundled with Vite
- CSS is optimized and minified

### Step 2: Verify the Build

Check that the following files exist:
- `dist/main/main/main.js` - Main process entry
- `dist/main/main/preload.js` - Preload script
- `dist/renderer/index.html` - Renderer entry
- `dist/renderer/assets/` - Bundled JavaScript and CSS

You can verify the build by running:
```bash
ls -la dist/main/main/
ls -la dist/renderer/
```

### Step 3: Create Distribution Package

```bash
npm run package
```

This creates a DMG installer for macOS (arm64) in the `release/` directory.

### Build Output

After running `npm run package`, you will find:
- `release/Network Monitor-<version>-arm64.dmg` - macOS installer
- `release/mac-arm64/Network Monitor.app` - Application bundle

### Installing the Packaged App

1. Open the DMG file from the `release/` directory
2. Drag the Network Monitor app to your Applications folder
3. Eject the DMG
4. Launch Network Monitor from Applications

Note: On first launch, macOS may show a security warning. Right-click the app and select "Open" to bypass Gatekeeper for unsigned apps.

## Testing

### Run Unit Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Test Coverage

Tests are located in `src/main/collectors/__tests__/` and cover:
- lsof output parsing
- ifconfig output parsing
- Interface resolution logic

## Theming

The application supports both dark and light themes. The theme preference is automatically saved to localStorage and persists across sessions.

### Switching Themes

Click the sun/moon icon button in the top-right corner of the header to toggle between dark and light themes.

### Theme Implementation

Themes are implemented using CSS custom properties (variables) defined in `App.css`. The `data-theme` attribute on the document element controls which theme is active:

- `[data-theme="dark"]` - Dark theme with deep blue/gray backgrounds
- `[data-theme="light"]` - Light theme with white/gray backgrounds

## App Icons

Applications are automatically assigned icons based on their name. The icon system recognizes applications in the following categories:

| Category | Examples | Color |
|----------|----------|-------|
| Browsers | Chrome, Firefox, Safari, Edge | Blue gradient |
| Development | node, python, java, git, docker | Purple gradient |
| Databases | mysql, postgres, mongodb, redis | Orange gradient |
| Servers | nginx, apache, httpd | Green gradient |
| Communication | slack, zoom, teams, discord | Pink gradient |
| Security | ssh, vpn, wireguard, openvpn | Red gradient |
| Media | spotify, vlc, quicktime | Teal gradient |
| Cloud | aws, gcloud, azure, dropbox | Sky blue gradient |

Applications that do not match any category are assigned a default gray icon.

## Architecture

### Data Collection

The app uses native macOS command-line tools:

1. **lsof** - Lists open files and network sockets
   - Runs `lsof -nP -iTCP` for TCP connections
   - Runs `lsof -nP -iUDP` for UDP connections
   - Parses output into structured records

2. **ifconfig** - Network interface configuration
   - Extracts IPv4 and IPv6 addresses for each interface
   - Maps socket addresses to interface names

### Process Architecture

- **Main Process**: Polls network data every 1-2 seconds, parses outputs, and sends structured snapshots to the renderer via IPC
- **Preload Script**: Secure IPC bridge with `contextIsolation` enabled
- **Renderer Process**: React UI that subscribes to updates and displays data in tables

### Security

- Uses `execFile` instead of `exec` to prevent shell injection
- Context isolation enabled
- No remote module
- nodeIntegration disabled
- All user inputs are sanitized

## Troubleshooting

### Common Issues

#### "window.networkAPI is not available" Error

This indicates the preload script is not loading correctly.

**Solutions:**
1. Ensure the build completed successfully:
   ```bash
   npm run build:main
   ```
2. Check that `dist/main/main/preload.js` exists
3. Restart the development server:
   ```bash
   pkill -9 Electron
   npm run dev
   ```

#### No Connections Shown

**Possible causes:**
- No active network connections
- Permission issues

**Solutions:**
1. Generate network activity (open a browser, start a server)
2. Try running with elevated permissions:
   ```bash
   sudo npm run dev
   ```
3. Grant Full Disk Access (see Permissions section)

#### App Won't Start

**Solutions:**
1. Verify Node.js version:
   ```bash
   node --version  # Must be 18+
   ```
2. Clean and reinstall:
   ```bash
   rm -rf node_modules dist
   npm install
   npm run dev
   ```
3. Check for port conflicts (Vite uses port 3000)

#### Build Errors

**Solutions:**
1. Check TypeScript compilation:
   ```bash
   npm run build:main 2>&1 | head -50
   ```
2. Ensure all dependencies are installed:
   ```bash
   npm install
   ```
3. Clear the build cache:
   ```bash
   rm -rf dist
   npm run build
   ```

#### Module Not Found Errors

If you see errors like "Cannot find module '../types/network'":

1. Rebuild from scratch:
   ```bash
   rm -rf dist
   npm run build:main
   ```
2. Verify tsconfig.main.json includes the types directory

### Permissions

The app works best when run with appropriate permissions. If some connections are hidden:

1. The app will show a warning banner
2. You may need to grant Full Disk Access

**To grant Full Disk Access:**
1. Open System Settings
2. Go to Privacy and Security > Full Disk Access
3. Click the + button
4. Add Terminal.app or the Network Monitor app
5. Restart the application

### Debugging

#### Main Process Logs

Main process `console.log` statements appear in the terminal where you ran `npm run dev`.

#### Renderer Process Logs

1. Open DevTools in the Electron window: View > Toggle Developer Tools (or Cmd+Option+I)
2. Check the Console tab for errors

#### Verbose Logging

Add debug statements to track issues:

```typescript
// In main process
console.log('Debug:', variableName);

// In renderer process (shows in DevTools)
console.log('Debug:', variableName);
```

### Performance Issues

If the app is slow or uses too much CPU:

1. Increase the refresh rate to 5 seconds in the UI
2. Close other resource-intensive applications
3. Check Activity Monitor for any runaway processes

## API Reference

### IPC Channels

| Channel | Direction | Description |
|---------|-----------|-------------|
| `network:getSnapshot` | Renderer to Main | Get a one-time snapshot |
| `network:subscribe` | Renderer to Main | Subscribe to updates |
| `network:unsubscribe` | Renderer to Main | Stop receiving updates |
| `network:setRefreshRate` | Renderer to Main | Change polling interval |
| `network:getStatus` | Renderer to Main | Check permissions/errors |
| `network:snapshotUpdate` | Main to Renderer | Push snapshot updates |
| `network:exportJSON` | Renderer to Main | Export snapshot to JSON file |

### Data Types

See [src/types/network.ts](src/types/network.ts) for complete type definitions.

#### NetworkSnapshot

```typescript
interface NetworkSnapshot {
  timestamp: number;
  apps: AppNetworkInfo[];
  status: {
    hasPermissionIssues: boolean;
    errorMessage?: string;
  };
}
```

#### AppNetworkInfo

```typescript
interface AppNetworkInfo {
  appName: string;
  pids: number[];
  connections: SocketConnection[];
  listeningPorts: number[];
  ports: number[];
  interfaces: string[];
  protocols: string[];
}
```

#### SocketConnection

```typescript
interface SocketConnection {
  key: string;
  command: string;
  pid: number;
  user: string;
  protocol: 'TCP' | 'UDP';
  localAddress: string;
  localPort: number;
  remoteAddress?: string;
  remotePort?: number;
  state?: string;
  interface: string;
}
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Add tests if applicable
5. Commit your changes: `git commit -am 'Add my feature'`
6. Push to the branch: `git push origin feature/my-feature`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues or questions, please open an issue on the repository.
