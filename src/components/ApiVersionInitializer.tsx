'use client';

import { useEffect } from 'react';
import { setupApiVersionDetection } from '@/lib/api-version-init';

export default function ApiVersionInitializer() {
  useEffect(() => {
    // Initialize API version detection when the component mounts
    setupApiVersionDetection();
  }, []);

  // This component doesn't render anything
  return null;
} 