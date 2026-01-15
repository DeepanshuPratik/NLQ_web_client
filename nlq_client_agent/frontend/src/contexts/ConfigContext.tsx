import React, { createContext, useContext } from 'react';
import { AppConfig } from '../types';

interface ConfigContextType {
  config: AppConfig;
}

const defaultConfig: AppConfig = {
  useMockEndpoints: process.env.REACT_APP_USE_MOCK_ENDPOINTS === 'true' || true,
  bypassGoogleAuth: process.env.REACT_APP_BYPASS_GOOGLE_AUTH === 'true' || false,
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000',
  googleClientId: process.env.REACT_APP_GOOGLE_CLIENT_ID || '',
};

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

interface ConfigProviderProps {
  children: React.ReactNode;
}

export const ConfigProvider: React.FC<ConfigProviderProps> = ({ children }) => {
  const value: ConfigContextType = {
    config: defaultConfig,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
};