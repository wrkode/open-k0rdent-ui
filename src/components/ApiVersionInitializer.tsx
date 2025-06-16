'use client';

import { initializeApiVersion } from '@/lib/api-version-init';
import { useEffect } from 'react';

export default function ApiVersionInitializer() {
  useEffect(() => {
    // Initialize API version detection when the component mounts
    initializeApiVersion();
  }, []);

  // This component doesn't render anything
  return null;
}
