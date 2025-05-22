'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import KubeContextBadge from "@/components/KubeContextBadge";
import { useState, useEffect } from 'react';
// Import app version from package.json
import packageInfo from '../../package.json';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { usePathname } from 'next/navigation';

const inter = Inter({ subsets: ["latin"] });

// Create a separate component for the app content so we can use the useAuth hook
function AppContent({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Don't render the layout for the login page
  const isLoginPage = pathname === '/login';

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
                src="/open-k0rdent-ui_transparent.png" 
                alt="open-k0rdent-ui logo" 
                width={50} 
                height={50} 
                className="mr-2"
              />
              <span className="text-2xl font-bold">open-k0rdent-ui</span>
            </Link>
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
        <aside className="w-64 bg-gray-100 text-black border-r border-gray-200 min-h-[calc(100vh-4rem)] flex flex-col fixed left-0 top-[4.5rem] bottom-0 overflow-y-auto dark:bg-gray-800 dark:text-white dark:border-gray-700">
          <nav className="px-2 py-4 flex-grow">
            <ul className="space-y-2">
              <li>
                <Link href="/" className="block px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/clusters" className="block px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  Clusters
                </Link>
                <ul className="mt-1 ml-4">
                  <li>
                    <Link href="/clustertemplates" className="block px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                      Templates
                    </Link>
                  </li>
                </ul>
              </li>
              <li>
                <Link href="/services" className="block px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  Services
                </Link>
                <ul className="mt-1 ml-4">
                  <li>
                    <Link href="/servicetemplates" className="block px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                      Templates
                    </Link>
                  </li>
                </ul>
              </li>
              <li>
                <Link href="/credentials" className="block px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  Credentials
                </Link>
              </li>
              <li>
                <Link href="/terminal" className="block px-4 py-2 hover:bg-gray-300 dark:hover:bg-gray-700 rounded transition-colors">
                  Terminal
                </Link>
              </li>
            </ul>
          </nav>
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
                {/* Website Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" className="mr-1">
                  <path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm7.5-6.923c-.67.204-1.335.82-1.887 1.855-.143.268-.276.56-.395.872.705.157 1.472.257 2.282.287V1.077zM4.249 3.539c.142-.384.304-.744.481-1.078a6.7 6.7 0 0 1 .597-.933A7.01 7.01 0 0 0 3.051 3.05c.362.184.763.349 1.198.49zM3.509 7.5c.036-1.07.188-2.087.436-3.008a9.124 9.124 0 0 1-1.565-.667A6.964 6.964 0 0 0 1.018 7.5h2.49zm1.4-2.741a12.344 12.344 0 0 0-.4 2.741H7.5V5.091c-.91-.03-1.783-.145-2.591-.332zM8.5 5.09V7.5h2.99a12.342 12.342 0 0 0-.399-2.741c-.808.187-1.681.301-2.591.332zM4.51 8.5c.035.987.176 1.914.399 2.741A13.612 13.612 0 0 1 7.5 10.91V8.5H4.51zm3.99 0v2.409c.91.03 1.783.145 2.591.332.223-.827.364-1.754.4-2.741H8.5zm-3.282 3.696c.12.312.252.604.395.872.552 1.035 1.218 1.65 1.887 1.855V11.91c-.81.03-1.577.13-2.282.287zm.11 2.276a6.696 6.696 0 0 1-.598-.933 8.853 8.853 0 0 1-.481-1.079 8.38 8.38 0 0 0-1.198.49 7.01 7.01 0 0 0 2.276 1.522zm-1.383-2.964A13.36 13.36 0 0 1 3.508 8.5h-2.49a6.963 6.963 0 0 0 1.362 3.675c.47-.258.995-.482 1.565-.667zm6.728 2.964a7.009 7.009 0 0 0 2.275-1.521 8.376 8.376 0 0 0-1.197-.49 8.853 8.853 0 0 1-.481 1.078 6.688 6.688 0 0 1-.597.933zM8.5 11.909v3.014c.67-.204 1.335-.82 1.887-1.855.143-.268.276-.56.395-.872A12.63 12.63 0 0 0 8.5 11.91zm3.555-.401c.57.185 1.095.409 1.565.667A6.963 6.963 0 0 0 14.982 8.5h-2.49a13.36 13.36 0 0 1-.437 3.008zM14.982 7.5a6.963 6.963 0 0 0-1.362-3.675c-.47.258-.995.482-1.565.667.248.92.4 1.938.437 3.008h2.49zM11.27 2.461c.177.334.339.694.482 1.078a8.368 8.368 0 0 0 1.196-.49 7.01 7.01 0 0 0-2.275-1.52c.218.283.418.597.597.932zm-.488 1.343a7.765 7.765 0 0 0-.395-.872C9.835 1.897 9.17 1.282 8.5 1.077V4.09c.81-.03 1.577-.13 2.282-.287z"/>
                </svg>
              </a>
              <a 
                href="https://docs.k0rdent.io" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-gray-900 dark:hover:text-gray-200"
                title="Documentation"
              >
                {/* Documentation Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z"/>
                </svg>
              </a>
              <a 
                href="https://github.com/mirantis-field/open-k0rdent-ui" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-gray-900 dark:hover:text-gray-200"
                title="GitHub Repository"
              >
                {/* GitHub Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
                </svg>
              </a>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-grow px-4 py-8 ml-64 overflow-y-auto dark:bg-gray-900">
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
          <AppContent>{children}</AppContent>
        </AuthProvider>
      </body>
    </html>
  );
}
