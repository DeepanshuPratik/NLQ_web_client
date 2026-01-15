import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { ConfigProvider } from './contexts/ConfigContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ApiService from './services/api';
import { User, Organization, Permission } from './types';

function App() {
  const config = {
    useMockEndpoints: process.env.REACT_APP_USE_MOCK_ENDPOINTS === 'true',
    bypassGoogleAuth: process.env.REACT_APP_BYPASS_GOOGLE_AUTH === 'true',
    apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000',
    googleClientId: process.env.REACT_APP_GOOGLE_CLIENT_ID || ''
  };

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<{ user: User; organization: Organization; permissions: Permission[]} | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('nlq_token');
      
      if (token && !config.bypassGoogleAuth) {
        try {
          const apiService = new ApiService(config.useMockEndpoints);
          apiService.setToken(token);
          const profile = await apiService.getUserProfile();
          setUserProfile(profile);
          setIsAuthenticated(true);
        } catch (error) {
          localStorage.removeItem('nlq_token');
        }
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, [config.bypassGoogleAuth, config.useMockEndpoints]);

  const handleLoginSuccess = async () => {
    try {
      const apiService = new ApiService(config.useMockEndpoints);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
      setIsAuthenticated(true);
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
        <AuthProvider useMockEndpoints={config.useMockEndpoints} bypassGoogleAuth={config.bypassGoogleAuth}>
          <Login onLoginSuccess={handleLoginSuccess} />
        </AuthProvider>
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
      <AuthProvider useMockEndpoints={config.useMockEndpoints} bypassGoogleAuth={config.bypassGoogleAuth}>
        <Dashboard 
          organization={userProfile.organization} 
          permissions={userProfile.permissions} 
        />
      </AuthProvider>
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
}

export default App;