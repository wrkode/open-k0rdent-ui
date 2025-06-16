'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

export type ActionCardProps = {
  title: string;
  icon: ReactNode;
  href: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  textColor: string;
};

export default function ActionCard({
  title,
  icon,
  href,
  gradientFrom,
  // gradientTo,
  // borderColor,
  textColor
}: ActionCardProps) {
  // Create a mapping for gradient and border classes
  const gradientClassMap: Record<string, { light: string; dark: string }> = {
    'blue-50': {
      light: 'from-blue-50 to-blue-100 border-blue-200',
      dark: 'dark:from-blue-900/20 dark:to-blue-800/20 dark:border-blue-700'
    },
    'indigo-50': {
      light: 'from-indigo-50 to-indigo-100 border-indigo-200',
      dark: 'dark:from-indigo-900/20 dark:to-indigo-800/20 dark:border-indigo-700'
    },
    'purple-50': {
      light: 'from-purple-50 to-purple-100 border-purple-200',
      dark: 'dark:from-purple-900/20 dark:to-purple-800/20 dark:border-purple-700'
    },
    'pink-50': {
      light: 'from-pink-50 to-pink-100 border-pink-200',
      dark: 'dark:from-pink-900/20 dark:to-pink-800/20 dark:border-pink-700'
    },
    'gray-50': {
      light: 'from-gray-50 to-gray-100 border-gray-200',
      dark: 'dark:from-gray-800/20 dark:to-gray-700/20 dark:border-gray-600'
    }
  };

  // Get the appropriate classes
  const colorClasses = gradientClassMap[gradientFrom] || {
    light: '',
    dark: ''
  };

  // Map text colors to dark mode
  const textColorMap: Record<string, string> = {
    'text-blue-700': 'dark:text-blue-300',
    'text-indigo-700': 'dark:text-indigo-300',
    'text-purple-700': 'dark:text-purple-300',
    'text-pink-700': 'dark:text-pink-300',
    'text-gray-700': 'dark:text-gray-300'
  };

  const darkTextColor = textColorMap[textColor] || 'dark:text-gray-100';

  return (
    <Link
      href={href}
      className={`block p-4 rounded-lg border bg-gradient-to-br ${colorClasses.light} ${colorClasses.dark} hover:shadow-md transition-shadow dark:bg-gray-800`}
    >
      <div className="flex flex-col items-center text-center">
        <div className={`${textColor} ${darkTextColor} mb-2`}>{icon}</div>
        <h3 className={`text-sm font-medium ${textColor} ${darkTextColor}`}>
          {title}
        </h3>
      </div>
    </Link>
  );
}
