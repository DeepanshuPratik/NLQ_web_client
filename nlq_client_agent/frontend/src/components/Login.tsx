import React from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from "../contexts/AuthContext";
import { useConfig } from "../contexts/ConfigContext";
import ApiService from "../services/api";

interface LoginProps {
  onLoginSuccess: () => void;
}

// Separate component for Google OAuth functionality
const GoogleSignInButton: React.FC<{ onLoginSuccess: () => void; setIsLoading: (loading: boolean) => void; setError: (error: string | null) => void }> = ({ onLoginSuccess, setIsLoading, setError }) => {
  const { login } = useAuth();
  const { config } = useConfig();
  const apiService = new ApiService(config.useMockEndpoints);

  const signIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await apiService.loginWithGoogle(tokenResponse.access_token);
        login(result.token, result.user);
        onLoginSuccess();
      } catch (err) {
        setError("Failed to login with Google. Please try again.");
        console.error("Login error:", err);
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setError("Google login failed. Please try again.");
      console.error("Google login error");
    },
    flow: 'implicit', // Use implicit flow for easier setup
  });

  return (
    <button
      onClick={() => signIn()}
      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
    >
      Sign in with Google
    </button>
  );
};

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const { login } = useAuth();
  const { config } = useConfig();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  const apiService = new ApiService(config.useMockEndpoints);

  const handleBypassLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiService.loginWithGoogle('john.doe@acme.com');
      login(result.token, result.user);
      onLoginSuccess();
    } catch (err) {
      setError("Bypass login failed. Please try again.");
      console.error("Bypass login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-8 w-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            NLQ Client Agent
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to access your natural language query dashboard
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-800">{error}</div>
            </div>
          )}

          <div className="space-y-4">
            {!config.bypassGoogleAuth ? (
              <div>
                {isLoading ? (
                  <button
                    disabled
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    Signing in...
                  </button>
                ) : (
                  <GoogleSignInButton onLoginSuccess={onLoginSuccess} setIsLoading={setIsLoading} setError={setError} />
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={handleBypassLogin}
                  disabled={isLoading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isLoading ? 'Signing in...' : 'Bypass Login (Developer Mode)'}
                </button>
                <div className="text-xs text-center text-gray-500">
                  Developer Mode: Simulating login as John Doe (Developer)
                </div>
              </div>
            )}

            {config.useMockEndpoints && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-yellow-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">Development Mode</h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>Using mock endpoints for development. Data is simulated.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;