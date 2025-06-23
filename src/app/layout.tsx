'use client';

import KubeContextBadge from '@/components/KubeContextBadge';
import { SidenavProvider } from '@/components/sidenav/components/SidenavProvider';
import { SidenavTrigger } from '@/components/sidenav/components/SidenavTrigger';
import { Sidenav } from '@/components/sidenav/Sidenav';
import { NextBreadcrumb } from '@/components/ui/NextBreadcrumb';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { DarkModeProvider, useDarkMode } from '@/lib/dark-mode-context';
import { cn } from '@/lib/utils';
import { MoonIcon, SunIcon } from 'lucide-react';
import { Inter } from 'next/font/google';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

// Error boundary component
interface LayoutErrorBoundaryState {
  hasError: boolean;
}

interface LayoutErrorBoundaryProps {
  children: React.ReactNode;
}

class LayoutErrorBoundary extends React.Component<
  LayoutErrorBoundaryProps,
  LayoutErrorBoundaryState
> {
  constructor(props: LayoutErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): LayoutErrorBoundaryState {
    console.error('Layout error:', error.message);
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Layout error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-gray-600 mb-4">
              Please refresh the page to try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Create a separate component for the app content so we can use the useAuth hook
function AppContent({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, username } = useAuth();
  const { darkMode, toggleDarkMode } = useDarkMode();
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Don't render the layout for the login page
  const isLoginPage = pathname === '/login';

  // Track client-side mounting to prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Effect to initialize sidebar state from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('sidebarCollapsed') === 'true';
      setSidebarCollapsed(savedState);
    }
  }, []);

  // Show loading spinner during auth check
  if (isLoading || !isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Function to toggle sidebar
  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', String(newState));
  };

  // If not authenticated or on login page, just render children without layout
  if (!isAuthenticated || isLoginPage) {
    return <>{children}</>;
  }

  return (
    <SidenavProvider
      isSidebarOpen={!sidebarCollapsed}
      setIsSidebarOpen={toggleSidebar}
    >
      <div className="min-h-screen flex flex-1 flex-col">
        <header className="h-[var(--header-height)] fixed top-0 left-0 right-0 z-20 bg-gray-100 text-black border-b border-gray-200 dark:bg-gray-800 dark:text-white dark:border-gray-700">
          <div className="flex justify-between items-center p-4">
            <div className="flex items-center pl-2">
              <Image
                className={cn('flex-shrink-0', 'w-[200px]')}
                src={
                  darkMode
                    ? '/images/k0rdent-enterprise-logo-horizontal-inverted.svg'
                    : '/images/k0rdent-enterprise-logo-horizontal.svg'
                }
                alt="k0rdent logo"
                width={200}
                height={41}
              />
              <div className="ml-10">
                <NextBreadcrumb />
              </div>
            </div>
            <div className=" pr-2 flex items-center gap-2">
              <KubeContextBadge />
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label={
                  darkMode ? 'Switch to light mode' : 'Switch to dark mode'
                }
              >
                {darkMode ? (
                  <SunIcon className="h-5 w-5 text-yellow-500" />
                ) : (
                  <MoonIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>
        </header>
        <div className="flex flex-1 pt-[var(--header-height)]">
          {/* TODO: Fetch for environment variable to see if auth is enabled, and pass it to the Sidenav component here */}
          <Sidenav isAuthEnabled={true} username={username || undefined} />
          <SidenavTrigger />
          <main className={cn('flex flex-col flex-1 px-8 py-4 overflow-auto')}>
            {children}
          </main>
        </div>
      </div>
    </SidenavProvider>
  );
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <title>open-k0rdent-ui | k0rdent UI</title>
        <meta
          name="description"
          content="A UI tool for platform engineers to manage Kubernetes clusters, cluster templates and services"
        />
      </head>
      <body
        className={`${inter.className} transition-colors duration-200 dark:bg-gray-900 dark:text-white`}
      >
        <Toaster />
        <DarkModeProvider>
          <AuthProvider>
            <LayoutErrorBoundary>
              <AppContent>{children}</AppContent>
            </LayoutErrorBoundary>
          </AuthProvider>
        </DarkModeProvider>
      </body>
    </html>
  );
}
