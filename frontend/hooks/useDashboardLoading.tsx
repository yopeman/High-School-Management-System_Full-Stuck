'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';

interface UseDashboardLoadingOptions {
  dependencies?: any[];
  delay?: number;
  autoStop?: boolean;
}

export function useDashboardLoading(options: UseDashboardLoadingOptions = {}) {
  const { isDashboardLoading, setDashboardLoading } = useAuth();
  const { dependencies = [], delay = 1000, autoStop = true } = options;
  const timeoutRef = useRef<NodeJS.Timeout>();
  const mountedRef = useRef(false);
  const [localLoading, setLocalLoading] = useState(false);

  // Start local loading when component mounts
  useEffect(() => {
    mountedRef.current = true;
    setLocalLoading(true);
    
    // Auto-stop after delay
    timeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setLocalLoading(false);
        setDashboardLoading(false);
      }
    }, delay);

    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [delay, setDashboardLoading]);

  // Auto-stop when dependencies change (indicating content is ready)
  useEffect(() => {
    if (localLoading && dependencies.length > 0) {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Stop loading immediately when dependencies are ready
      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setLocalLoading(false);
          setDashboardLoading(false);
        }
      }, 100); // Very short delay to ensure smooth transition
    }
  }, dependencies);

  // Stop loading when dependencies are empty (initial state)
  useEffect(() => {
    if (localLoading && dependencies.length === 0) {
      // If no dependencies, stop loading after a reasonable delay
      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setLocalLoading(false);
          setDashboardLoading(false);
        }
      }, 2000); // 2 seconds max for initial loading
    }
  }, [localLoading, dependencies]);

  const stopLoading = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setLocalLoading(false);
    setDashboardLoading(false);
  };

  const startLoading = () => {
    setLocalLoading(true);
    setDashboardLoading(true);
  };

  return {
    isDashboardLoading: localLoading || isDashboardLoading,
    stopLoading,
    startLoading,
    setDashboardLoading
  };
}

  const stopLoading = () => {
    setDashboardLoading(false);
  };

  const startLoading = () => {
    setDashboardLoading(true);
  };

  return {
    isDashboardLoading,
    stopLoading,
    startLoading,
    setDashboardLoading
  };
}
