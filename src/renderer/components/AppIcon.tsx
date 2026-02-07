import React from 'react';
import {
  Globe,
  Terminal,
  Code,
  Database,
  Server,
  Cloud,
  Shield,
  Music,
  Video,
  MessageCircle,
  Mail,
  Download,
  Upload,
  Wifi,
  HardDrive,
  Cpu,
  Monitor,
  Smartphone,
  Chrome,
  Github,
  Slack,
  Box,
  Zap,
  Lock,
  Key,
  FileCode,
  Layers,
  Network,
  Radio,
  Bluetooth,
  Cable,
  Router,
  Share2,
  type LucideIcon
} from 'lucide-react';

// Map app names to appropriate icons based on keywords
const getIconForApp = (appName: string): LucideIcon => {
  const name = appName.toLowerCase();
  
  // Browsers
  if (name.includes('chrome') || name.includes('chromium')) return Chrome;
  if (name.includes('safari') || name.includes('webkit')) return Globe;
  if (name.includes('firefox') || name.includes('mozilla')) return Globe;
  if (name.includes('edge') || name.includes('browser')) return Globe;
  
  // Development tools
  if (name.includes('node') || name.includes('npm') || name.includes('yarn')) return Code;
  if (name.includes('python') || name.includes('python3')) return FileCode;
  if (name.includes('java') || name.includes('jvm')) return FileCode;
  if (name.includes('ruby') || name.includes('rails')) return FileCode;
  if (name.includes('go') || name.includes('golang')) return FileCode;
  if (name.includes('rust') || name.includes('cargo')) return FileCode;
  if (name.includes('docker') || name.includes('containerd')) return Box;
  if (name.includes('git') || name.includes('github')) return Github;
  if (name.includes('code') || name.includes('vscode') || name.includes('visual studio')) return Code;
  if (name.includes('xcode') || name.includes('simulator')) return Monitor;
  if (name.includes('terminal') || name.includes('iterm') || name.includes('zsh') || name.includes('bash')) return Terminal;
  
  // Databases
  if (name.includes('mysql') || name.includes('mariadb')) return Database;
  if (name.includes('postgres') || name.includes('psql')) return Database;
  if (name.includes('mongo') || name.includes('mongodb')) return Database;
  if (name.includes('redis')) return Database;
  if (name.includes('sqlite')) return Database;
  if (name.includes('elastic') || name.includes('opensearch')) return Database;
  
  // Servers
  if (name.includes('nginx') || name.includes('apache') || name.includes('httpd')) return Server;
  if (name.includes('server') || name.includes('daemon')) return Server;
  if (name.includes('express') || name.includes('koa') || name.includes('fastify')) return Server;
  
  // Cloud & Network
  if (name.includes('aws') || name.includes('amazon')) return Cloud;
  if (name.includes('azure') || name.includes('microsoft')) return Cloud;
  if (name.includes('gcloud') || name.includes('google')) return Cloud;
  if (name.includes('dropbox') || name.includes('icloud') || name.includes('onedrive')) return Cloud;
  if (name.includes('sync') || name.includes('backup')) return Cloud;
  
  // Communication
  if (name.includes('slack')) return Slack;
  if (name.includes('discord') || name.includes('teams') || name.includes('zoom')) return MessageCircle;
  if (name.includes('skype') || name.includes('facetime')) return Video;
  if (name.includes('mail') || name.includes('outlook') || name.includes('thunderbird')) return Mail;
  if (name.includes('message') || name.includes('chat') || name.includes('telegram') || name.includes('whatsapp')) return MessageCircle;
  
  // Media
  if (name.includes('spotify') || name.includes('music') || name.includes('audio') || name.includes('sound')) return Music;
  if (name.includes('vlc') || name.includes('video') || name.includes('netflix') || name.includes('youtube')) return Video;
  if (name.includes('stream') || name.includes('plex') || name.includes('kodi')) return Video;
  
  // Security
  if (name.includes('vpn') || name.includes('tunnel') || name.includes('wireguard') || name.includes('openvpn')) return Shield;
  if (name.includes('firewall') || name.includes('security') || name.includes('antivirus')) return Shield;
  if (name.includes('keychain') || name.includes('vault') || name.includes('1password') || name.includes('lastpass')) return Key;
  if (name.includes('ssh') || name.includes('ssl') || name.includes('tls')) return Lock;
  
  // System
  if (name.includes('kernel') || name.includes('launchd') || name.includes('systemd')) return Cpu;
  if (name.includes('finder') || name.includes('explorer')) return HardDrive;
  if (name.includes('spotlight') || name.includes('mds')) return HardDrive;
  if (name.includes('update') || name.includes('installer')) return Download;
  if (name.includes('print') || name.includes('cups')) return Share2;
  
  // Networking
  if (name.includes('dns') || name.includes('mdns') || name.includes('resolved')) return Network;
  if (name.includes('dhcp') || name.includes('network')) return Router;
  if (name.includes('wifi') || name.includes('airport')) return Wifi;
  if (name.includes('bluetooth') || name.includes('blued')) return Bluetooth;
  if (name.includes('ethernet') || name.includes('en0') || name.includes('en1')) return Cable;
  if (name.includes('share') || name.includes('smb') || name.includes('afp') || name.includes('nfs')) return Share2;
  
  // Transfer
  if (name.includes('curl') || name.includes('wget') || name.includes('download')) return Download;
  if (name.includes('upload') || name.includes('ftp') || name.includes('sftp')) return Upload;
  if (name.includes('torrent') || name.includes('transmission')) return Download;
  
  // Apple specific
  if (name.includes('apple') || name.includes('coreaudio') || name.includes('coreservice')) return Layers;
  if (name.includes('iphone') || name.includes('ipad') || name.includes('mobile')) return Smartphone;
  if (name.includes('airplay') || name.includes('airdrop')) return Radio;
  
  // Default
  return Box;
};

// Get a color class based on app category
const getColorForApp = (appName: string): string => {
  const name = appName.toLowerCase();
  
  if (name.includes('chrome') || name.includes('safari') || name.includes('firefox') || name.includes('browser') || name.includes('edge')) {
    return 'icon-browser';
  }
  if (name.includes('node') || name.includes('python') || name.includes('java') || name.includes('code') || name.includes('vscode') || name.includes('terminal')) {
    return 'icon-dev';
  }
  if (name.includes('mysql') || name.includes('postgres') || name.includes('mongo') || name.includes('redis') || name.includes('database')) {
    return 'icon-database';
  }
  if (name.includes('server') || name.includes('nginx') || name.includes('apache') || name.includes('docker')) {
    return 'icon-server';
  }
  if (name.includes('slack') || name.includes('discord') || name.includes('teams') || name.includes('zoom') || name.includes('mail') || name.includes('message')) {
    return 'icon-communication';
  }
  if (name.includes('vpn') || name.includes('security') || name.includes('firewall') || name.includes('ssh') || name.includes('key')) {
    return 'icon-security';
  }
  if (name.includes('spotify') || name.includes('music') || name.includes('video') || name.includes('netflix') || name.includes('stream')) {
    return 'icon-media';
  }
  if (name.includes('cloud') || name.includes('aws') || name.includes('azure') || name.includes('dropbox') || name.includes('sync')) {
    return 'icon-cloud';
  }
  
  return 'icon-default';
};

interface AppIconProps {
  appName: string;
  size?: number;
}

const AppIcon: React.FC<AppIconProps> = ({ appName, size = 16 }) => {
  const Icon = getIconForApp(appName);
  const colorClass = getColorForApp(appName);
  
  return (
    <div className={`app-icon ${colorClass}`}>
      <Icon size={size} />
    </div>
  );
};

export default AppIcon;
