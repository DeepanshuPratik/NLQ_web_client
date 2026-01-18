import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DeveloperModeProvider } from './contexts/DeveloperModeContext';
import { ConfigProvider } from './contexts/ConfigContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ApiService from './services/api';
import { User, Organization, Permission } from './types';

const AppContent: React.FC<{ config: any }> = ({ config }) => {
  const { user, isAuthenticated, token } = useAuth();
  const [userProfile, setUserProfile] = useState<{ user: User; organization: Organization; permissions: Permission[]} | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      // User is authenticated, get their profile
      const getProfile = async () => {
        try {
          const apiService = new ApiService(config.useMockEndpoints);
          if (token) {
            apiService.setToken(token);
          }
          const profile = await apiService.getUserProfile();
          setUserProfile(profile);
        } catch (error) {
          console.error('Failed to load user profile:', error);
        } finally {
          setIsLoading(false);
        }
      };

      getProfile();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, user, token, config.useMockEndpoints]);

  const handleLoginSuccess = async () => {
    try {
      const apiService = new ApiService(config.useMockEndpoints);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const loginContent = (
      <ConfigProvider>
        <DeveloperModeProvider useMockEndpoints={config.useMockEndpoints}>
          <Login onLoginSuccess={handleLoginSuccess} />
        </DeveloperModeProvider>
      </ConfigProvider>
    );

    if (config.bypassGoogleAuth) {
      return loginContent;
    }

    return (
      <GoogleOAuthProvider clientId={config.googleClientId}>
        {loginContent}
      </GoogleOAuthProvider>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const dashboardContent = (
    <ConfigProvider>
      <DeveloperModeProvider useMockEndpoints={config.useMockEndpoints}>
        <Dashboard 
          organization={userProfile.organization} 
          permissions={userProfile.permissions} 
        />
      </DeveloperModeProvider>
    </ConfigProvider>
  );

  if (config.bypassGoogleAuth) {
    return dashboardContent;
  }

  return (
    <GoogleOAuthProvider clientId={config.googleClientId}>
      {dashboardContent}
    </GoogleOAuthProvider>
  );
};

function App() {
  const config = {
    useMockEndpoints: process.env.REACT_APP_USE_MOCK_ENDPOINTS === 'true',
    bypassGoogleAuth: process.env.REACT_APP_BYPASS_GOOGLE_AUTH === 'true',
    apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000',
    googleClientId: process.env.REACT_APP_GOOGLE_CLIENT_ID || ''
  };

  return (
    <AuthProvider useMockEndpoints={config.useMockEndpoints} bypassGoogleAuth={config.bypassGoogleAuth}>
      <AppContent config={config} />
    </AuthProvider>
  );
}

export default App;