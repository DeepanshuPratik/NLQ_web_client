import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, AuthContextType } from '../types';
import ApiService from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { token: string; user: User } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: User }
  | { type: 'LOADING_COMPLETE' };

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('nlq_token'),
  isAuthenticated: false,
  loading: true,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        token: action.payload.token,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        token: null,
        user: null,
        isAuthenticated: false,
        loading: false,
      };
    case 'LOGOUT':
      return {
        ...state,
        token: null,
        user: null,
        isAuthenticated: false,
        loading: false,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
      };
    case 'LOADING_COMPLETE':
      return { ...state, loading: false };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
  useMockEndpoints: boolean;
  bypassGoogleAuth: boolean;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ 
  children, 
  useMockEndpoints, 
  bypassGoogleAuth 
}) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const apiService = new ApiService(useMockEndpoints);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('nlq_token');
      
      if (token && !bypassGoogleAuth) {
        try {
          apiService.setToken(token);
          const user = await apiService.getCurrentUser();
          dispatch({ type: 'SET_USER', payload: user });
        } catch (error) {
          localStorage.removeItem('nlq_token');
          dispatch({ type: 'LOADING_COMPLETE' });
        }
      } else if (bypassGoogleAuth) {
        // Auto-login with mock user for development
        const mockResult = await apiService.loginWithGoogle('john.doe@acme.com');
        localStorage.setItem('nlq_token', mockResult.token);
        apiService.setToken(mockResult.token);
        dispatch({ 
          type: 'LOGIN_SUCCESS', 
          payload: { 
            token: mockResult.token, 
            user: mockResult.user 
          } 
        });
      } else {
        dispatch({ type: 'LOADING_COMPLETE' });
      }
    };

    initAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useMockEndpoints, bypassGoogleAuth]);

  const login = async (token: string, user: User) => {
    localStorage.setItem('nlq_token', token);
    apiService.setToken(token);
    dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } });
  };

  const logout = () => {
    localStorage.removeItem('nlq_token');
    apiService.clearToken();
    dispatch({ type: 'LOGOUT' });
  };

  const value: AuthContextType = {
    user: state.user,
    token: state.token,
    login,
    logout,
    isAuthenticated: state.isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};