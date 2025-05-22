'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import Image from 'next/image';
import logo from "../../../public/images/logo.svg"

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Username and password are required');
      return;
    }

    try {
      // Basic authentication - Encode username:password in base64
      const token = btoa(`${username}:${password}`);
      
      // Here you would typically validate credentials against a backend
      // For now, we'll use a simple check against environment variables
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        login(data.token);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('An error occurred during login');
      console.error('Login error:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-[10vh] sm:pt-[15vh] bg-gray-100 dark:bg-gray-900">
      <div className="flex flex-col items-center mb-8 sm:mb-12">
        <div className="mb-2">
          <Image src={logo} alt="open-k0rdent-ui logo" width={150} height={150} />
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] rounded-lg p-8 sm:p-12 w-[90%] max-w-md mx-4">
        <div className="flex flex-col items-center mb-6">
          <h1 className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">
            Sign in
          </h1>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-400 dark:text-gray-300 text-sm mb-2" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="w-full border-b border-gray-300 dark:border-gray-600 bg-transparent py-2 px-0 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              disabled={isLoading}
              autoComplete="username"
            />
          </div>
          
          <div className="mb-12">
            <label className="block text-gray-400 dark:text-gray-300 text-sm mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="w-full border-b border-gray-300 dark:border-gray-600 bg-transparent py-2 px-0 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={isLoading}
              autoComplete="current-password"
            />
          </div>
          
          <div className="flex items-center justify-center mb-6">
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 