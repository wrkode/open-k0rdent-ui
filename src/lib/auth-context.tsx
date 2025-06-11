'use client';

import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState
} from 'react';

interface AuthContextType {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to extract username from token
const extractUsernameFromToken = (token: string): string | null => {
  try {
    // The token is base64 encoded "username:password"
    const decoded = atob(token);
    const username = decoded.split(':')[0];
    return username;
  } catch (error) {
    console.error('Error extracting username from token:', error);
    return null;
  }
};

// Helper function to set token in both localStorage and cookies
const setTokenStorage = (token: string | null) => {
  if (token) {
    localStorage.setItem('k0rdent-token', token);
    // Set cookie for middleware auth checks (30 day expiry)
    Cookies.set('k0rdent-token', token, { expires: 30, sameSite: 'strict' });
  } else {
    localStorage.removeItem('k0rdent-token');
    Cookies.remove('k0rdent-token');
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Initialize token from localStorage on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('k0rdent-token');
    if (storedToken) {
      setToken(storedToken);
      setUsername(extractUsernameFromToken(storedToken));
      // Ensure cookie is set as well
      Cookies.set('k0rdent-token', storedToken, {
        expires: 30,
        sameSite: 'strict'
      });
    }
    setIsLoading(false);
  }, []);

  // Login function
  const login = (newToken: string) => {
    setToken(newToken);
    setUsername(extractUsernameFromToken(newToken));
    setTokenStorage(newToken);
    router.push('/');
  };

  // Logout function
  const logout = () => {
    setToken(null);
    setUsername(null);
    setTokenStorage(null);
    router.push('/login');
  };

  const value = {
    token,
    username,
    isAuthenticated: !!token,
    login,
    logout,
    isLoading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
