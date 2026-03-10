import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.loom.agent',
  appName: 'LoomAgent',
  webDir: 'out',
  server: {
    allowNavigation: ['*']
  },
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: true
  }
};

export default config;
