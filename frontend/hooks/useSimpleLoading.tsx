'use client';

import { useState, useEffect } from 'react';

interface UseSimpleLoadingOptions {
  minLoadingTime?: number;
  onComplete?: () => void;
}

export function useSimpleLoading(options: UseSimpleLoadingOptions = {}) {
  const { minLoadingTime = 1500, onComplete } = options;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Start loading when component mounts
    setIsLoading(true);

    // Stop loading after minimum time
    const timer = setTimeout(() => {
      setIsLoading(false);
      onComplete?.();
    }, minLoadingTime);

    return () => clearTimeout(timer);
  }, [minLoadingTime, onComplete]);

  const stopLoading = () => {
    setIsLoading(false);
    onComplete?.();
  };

  return {
    isLoading,
    stopLoading
  };
}


