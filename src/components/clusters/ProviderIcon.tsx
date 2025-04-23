import Image from 'next/image';
import { getProviderIconPath } from '@/lib/provider-utils';
import { getProviderInfoFromTemplate } from '@/lib/provider-utils';
import { useState, useEffect } from 'react';

interface ProviderIconProps {
  templateName: string;
  size?: number;
  showName?: boolean;
  className?: string;
}

export default function ProviderIcon({ templateName, size = 24, showName = false, className = '' }: ProviderIconProps) {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  
  // Effect to detect dark mode
  useEffect(() => {
    // Check if we're in the browser
    if (typeof window !== 'undefined') {
      // Check for dark mode on initial render
      setIsDarkMode(document.documentElement.classList.contains('dark'));
      
      // Set up observer to monitor changes to dark mode
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.attributeName === 'class') {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
          }
        });
      });
      
      observer.observe(document.documentElement, { attributes: true });
      
      // Clean up observer on unmount
      return () => observer.disconnect();
    }
  }, []);
  
  const iconPath = getProviderIconPath(templateName, isDarkMode);
  const { provider } = getProviderInfoFromTemplate(templateName);
  
  // Format provider name for display
  const formattedProvider = provider.charAt(0).toUpperCase() + provider.slice(1);
  
  return (
    <div className={`flex items-center ${className}`}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <Image 
          src={iconPath}
          alt={`${formattedProvider} provider`}
          width={size}
          height={size}
          className="object-contain"
        />
      </div>
      {showName && (
        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          {formattedProvider}
        </span>
      )}
    </div>
  );
} 