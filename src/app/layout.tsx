'use client';

import React from 'react';
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import KubeContextBadge from "@/components/KubeContextBadge";
import { useState, useEffect } from 'react';
import packageInfo from '../../package.json';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { usePathname } from 'next/navigation';
import logo from "../../public/images/logo.svg"
import { 
  LayoutDashboard,
  Boxes,
  Network,
  KeyRound,
  CornerDownRight,
  BookOpen,
  Github,
  Globe,
  PanelRightClose,
  PanelRightOpen,
  Package,
} from 'lucide-react';

const inter = Inter({ subsets: ["latin"] });

// Error boundary component
interface LayoutErrorBoundaryState {
  hasError: boolean;
}

interface LayoutErrorBoundaryProps {
  children: React.ReactNode;
}

class LayoutErrorBoundary extends React.Component<LayoutErrorBoundaryProps, LayoutErrorBoundaryState> {
  constructor(props: LayoutErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): LayoutErrorBoundaryState {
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
            <p className="text-gray-600 mb-4">Please refresh the page to try again.</p>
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
  const { isAuthenticated, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Don't render the layout for the login page
  const isLoginPage = pathname === '/login';

  // Track client-side mounting to prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Effect to initialize dark mode from localStorage and set body class
  useEffect(() => {
    // Check if localStorage is available
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('darkMode') === 'true';
      setDarkMode(savedMode);
      
      // Apply dark mode class to document
      if (savedMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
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

  // Function to toggle dark mode
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    
    // Update localStorage
    localStorage.setItem('darkMode', String(newMode));
    
    // Update document class
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Function to toggle the dropdown
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // Function to close the dropdown
  const closeDropdown = () => {
    setDropdownOpen(false);
  };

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
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-100 text-black border-b border-gray-200 p-0 fixed top-0 left-0 right-0 z-10 dark:bg-gray-800 dark:text-white dark:border-gray-700">
        <div className="flex justify-between items-center p-4">
          <div className="flex items-center pl-2">
            <Link href="/" className="flex items-center">
              <Image 
                src={logo}
                alt="open-k0rdent-ui logo" 
                width={50} 
                height={50} 
                className="mr-2"
              />
              <span className="text-2xl font-bold">open-k0rdent-ui</span>
            </Link>
            <button
              onClick={toggleSidebar}
              className="ml-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelRightClose className="w-5 h-5" />
              ) : (
                <PanelRightOpen className="w-5 h-5" />
              )}
            </button>
            <div className="ml-4">
              <KubeContextBadge />
            </div>
          </div>
          
          {/* Settings dropdown */}
          <div className="relative pr-2">
            <button 
              onClick={toggleDropdown}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Settings"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
                <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115l.094-.319z"/>
              </svg>
            </button>
            
            {dropdownOpen && (
              <>
                {/* Invisible overlay to capture clicks outside the dropdown */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={closeDropdown}
                ></div>
                
                {/* Dropdown menu */}
                <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 z-20">
                  <div className="py-1">
                    <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700">
                      <span className="font-medium">Settings</span>
                    </div>
                    <div className="px-4 py-2">
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm text-gray-700 dark:text-gray-200">Dark Mode</span>
                        <div className="relative">
                          <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={darkMode}
                            onChange={toggleDarkMode}
                          />
                          <div className={`block w-10 h-6 rounded-full ${darkMode ? 'bg-blue-600' : 'bg-gray-300'} transition-colors duration-200`}></div>
                          <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ${darkMode ? 'transform translate-x-4' : ''}`}></div>
                        </div>
                      </label>
                    </div>
                    <button
                      onClick={logout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700 border-t border-gray-200 dark:border-gray-700"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      
      <div className="flex flex-1 pt-[4.5rem]">
        {/* Side Menu */}
        <aside className={`${sidebarCollapsed ? 'w-16' : 'w-64'} bg-gray-100 text-black border-r border-gray-200 min-h-[calc(100vh-4rem)] flex flex-col fixed left-0 top-[4.5rem] bottom-0 overflow-y-auto transition-all duration-300 dark:bg-gray-800 dark:text-white dark:border-gray-700`}>
          <nav className="px-2 py-4 flex-grow">
            <ul className="space-y-2">
              <li>
                <Link href="/" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && <span>Dashboard</span>}
                </Link>
              </li>
              <li>
                <Link href="/clusters" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  <Network className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && <span>Clusters</span>}
                </Link>
                {!sidebarCollapsed && (
                  <ul className="mt-1 ml-4">
                    <li>
                      <Link href="/clustertemplates" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                        <CornerDownRight className="w-5 h-5" /> 
                        <span>Templates</span>
                      </Link>
                    </li>
                  </ul>
                )}
              </li>
              <li>
                <Link href="/services" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  <Boxes className="w-5 h-5 flex-shrink-0" /> 
                  {!sidebarCollapsed && <span>Services</span>}
                </Link>
                {!sidebarCollapsed && (
                  <ul className="mt-1 ml-4">
                    <li>
                      <Link href="/servicetemplates" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                        <CornerDownRight className="w-5 h-5" /> 
                        <span>Templates</span>
                      </Link>
                    </li>
                  </ul>
                )}
              </li>
              <li>
                <Link href="/credentials" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  <KeyRound className="w-5 h-5 flex-shrink-0" /> 
                  {!sidebarCollapsed && <span>Credentials</span>}
                </Link>
              </li>
              <li>
                <Link href="/addons" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  <Package className="w-5 h-5 flex-shrink-0" /> 
                  {!sidebarCollapsed && <span>Addons</span>}
                </Link>
              </li>
            </ul>
          </nav>
          {!sidebarCollapsed && (
            <>
              <div className="px-4 py-2 pb-1 text-center text-xs text-gray-600 dark:text-gray-400 border-t border-gray-300 dark:border-gray-700">
                <p className="flex items-center justify-center gap-2">
                  <span>Developed by Mirantis PreSales</span>
                </p>
              </div>
              <div className="pb-2 text-center text-xs text-gray-500 dark:text-gray-400">
                <p>
                  open-k0rdent-ui v{packageInfo.version}
                </p>
              </div>
              <div className="pb-4 flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
                <a 
                  href="https://mirantis.com/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-gray-900 dark:hover:text-gray-200 flex items-center"
                  title="Mirantis Website"
                >
                  <Globe className="w-4 h-4" />
                </a>
                <a 
                  href="https://docs.k0rdent.io" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-gray-900 dark:hover:text-gray-200"
                  title="Documentation"
                >
                  <BookOpen className="w-4 h-4" />
                </a>
                <a 
                  href="https://github.com/mirantis-field/open-k0rdent-ui" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-gray-900 dark:hover:text-gray-200"
                  title="GitHub Repository"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </>
          )}
        </aside>

        {/* Main Content */}
        <main className={`flex-grow px-4 py-8 ${sidebarCollapsed ? 'ml-16' : 'ml-64'} transition-all duration-300 dark:bg-gray-900`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <title>open-k0rdent-ui | k0rdent UI</title>
        <meta name="description" content="A UI tool for platform engineers to manage Kubernetes clusters, cluster templates and services" />
      </head>
      <body className={`${inter.className} transition-colors duration-200 dark:bg-gray-900 dark:text-white`}>
        <AuthProvider>
          <LayoutErrorBoundary>
            <AppContent>{children}</AppContent>
          </LayoutErrorBoundary>
        </AuthProvider>
      </body>
    </html>
  );
}
