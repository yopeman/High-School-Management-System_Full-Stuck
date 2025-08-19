# Loading System Documentation

This document describes the comprehensive loading system implemented for the High School Management System, which provides smooth loading experiences from login to dashboard.

## Overview

The loading system consists of multiple components and hooks that work together to provide:
- **Global Loading**: Full-screen loading with school branding
- **Dashboard Loading**: Loading states while preparing dashboard content
- **Progress Loading**: Progress indicators for long-running operations
- **Toast Loading**: Non-intrusive loading notifications
- **Skeleton Loading**: Content placeholders during loading

## Components

### 1. GlobalLoading
Full-screen loading component with school logo and branding.

```tsx
import { GlobalLoading } from "@/components/ui/global-loading"

// With logo
<GlobalLoading message="Loading your dashboard..." showLogo={true} />

// Without logo (for dashboard loading)
<GlobalLoading message="Preparing your dashboard..." showLogo={false} />
```

**Props:**
- `message`: Loading message to display
- `className`: Additional CSS classes
- `showLogo`: Whether to show the school logo

### 2. DashboardLoading
Dashboard-specific loading component with progress steps.

```tsx
import { DashboardLoading } from "@/components/ui/dashboard-loading"

<DashboardLoading 
  message="Preparing your dashboard..." 
  showProgress={true}
/>
```

**Props:**
- `message`: Loading message
- `className`: Additional CSS classes
- `showProgress`: Whether to show progress steps

### 3. LoadingOverlay
Overlay loading for specific components or sections.

```tsx
import { LoadingOverlay } from "@/components/ui/loading-overlay"

<LoadingOverlay isLoading={isLoading} message="Saving...">
  <YourComponent />
</LoadingOverlay>
```

**Props:**
- `isLoading`: Whether to show the overlay
- `message`: Loading message
- `children`: Content to overlay
- `spinnerSize`: Size of the spinner

### 4. Skeleton Components
Content placeholders during loading.

```tsx
import { 
  Skeleton, 
  SkeletonText, 
  SkeletonCard, 
  SkeletonDashboard 
} from "@/components/ui/skeleton"

// Basic skeleton
<Skeleton className="h-4 w-full" />

// Text skeleton
<SkeletonText lines={3} />

// Dashboard skeleton
<SkeletonDashboard />
```

## Hooks

### 1. useDashboardLoading
Automatically manages dashboard loading states.

```tsx
import { useDashboardLoading } from "@/hooks/useDashboardLoading"

export function YourDashboard() {
  const { isDashboardLoading, stopLoading } = useDashboardLoading({
    dependencies: [data, user],
    delay: 1000,
    autoStop: true
  });

  // Dashboard loading will automatically stop when dependencies change
  return <div>Your dashboard content</div>
}
```

**Options:**
- `dependencies`: Array of values that indicate when content is ready
- `delay`: Minimum loading time in milliseconds
- `autoStop`: Whether to automatically stop loading

### 2. useLoadingState
Comprehensive loading state management.

```tsx
import { useLoadingState } from "@/hooks/useLoadingState"

export function YourComponent() {
  const { 
    loadingState, 
    startLoading, 
    stopLoading,
    setProgressLoading,
    updateProgress 
  } = useLoadingState({
    initialMessage: "Loading...",
    autoReset: true,
    resetDelay: 3000
  });

  const handleSubmit = async () => {
    startLoading("Processing...");
    
    // Simulate progress
    setProgressLoading("Uploading files...", 0);
    updateProgress(25, "Processing data...");
    updateProgress(50, "Saving...");
    updateProgress(100, "Complete!");
    
    setTimeout(() => stopLoading(), 1000);
  };

  return <div>Your component</div>
}
```

### 3. useLoading (Context)
Global loading context for application-wide loading states.

```tsx
import { useLoading } from "@/contexts/loading-context"

export function YourComponent() {
  const { 
    startGlobalLoading, 
    stopGlobalLoading,
    startDashboardLoading,
    startProgressLoading,
    updateProgress 
  } = useLoading();

  const handleLogin = async () => {
    startGlobalLoading("Authenticating...");
    
    try {
      await login();
      startDashboardLoading("Preparing your dashboard...");
      
      // Simulate dashboard preparation
      startProgressLoading("Loading user data...", 0);
      updateProgress(25, "Loading classes...");
      updateProgress(50, "Loading notifications...");
      updateProgress(75, "Setting up interface...");
      updateProgress(100, "Ready!");
      
      setTimeout(() => {
        stopGlobalLoading();
        // Dashboard loading will be handled by useDashboardLoading hook
      }, 2000);
      
    } catch (error) {
      stopGlobalLoading();
    }
  };

  return <button onClick={handleLogin}>Login</button>
}
```

## Usage Examples

### 1. Login Flow
```tsx
// In login page
const handleLogin = async () => {
  const { startGlobalLoading, startDashboardLoading } = useLoading();
  
  startGlobalLoading("Authenticating...");
  
  try {
    const success = await login(email, password);
    if (success) {
      startDashboardLoading("Preparing your dashboard...");
      // Redirect will happen automatically
    }
  } catch (error) {
    stopGlobalLoading();
  }
};
```

### 2. Dashboard Loading
```tsx
// In dashboard components
export function AdminDashboard() {
  const { isDashboardLoading } = useDashboardLoading({
    dependencies: [currentPage, userData],
    delay: 1500
  });

  if (isDashboardLoading) {
    return <DashboardLoading message="Preparing admin dashboard..." />;
  }

  return <div>Dashboard content</div>;
}
```

### 3. Data Fetching
```tsx
// In components that fetch data
export function DataComponent() {
  const { loadingState, startLoading, stopLoading } = useLoadingState();
  const [data, setData] = useState(null);

  const fetchData = async () => {
    startLoading("Fetching data...");
    
    try {
      const result = await api.getData();
      setData(result);
    } finally {
      stopLoading();
    }
  };

  return (
    <LoadingOverlay isLoading={loadingState.isLoading} message={loadingState.message}>
      <div>Your data: {data}</div>
    </LoadingOverlay>
  );
}
```

### 4. Form Submission
```tsx
// In forms
export function FormComponent() {
  const { loadingState, startLoading, stopLoading } = useLoadingState();

  const handleSubmit = async (formData) => {
    startLoading("Submitting form...");
    
    try {
      await submitForm(formData);
      stopLoading("Form submitted successfully!");
    } catch (error) {
      stopLoading("Error submitting form");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <button 
        type="submit" 
        disabled={loadingState.isLoading}
      >
        {loadingState.isLoading ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
```

## Best Practices

1. **Use appropriate loading types:**
   - `GlobalLoading` for full-screen operations
   - `DashboardLoading` for dashboard preparation
   - `LoadingOverlay` for component-specific loading
   - `Skeleton` for content placeholders

2. **Set meaningful dependencies:**
   - Include all data that needs to be loaded
   - Consider user interactions that affect content

3. **Provide user feedback:**
   - Use descriptive loading messages
   - Show progress for long operations
   - Give estimated completion times when possible

4. **Handle errors gracefully:**
   - Always stop loading on error
   - Provide clear error messages
   - Allow users to retry operations

5. **Optimize loading times:**
   - Use skeleton loading for immediate feedback
   - Implement progressive loading for large datasets
   - Cache frequently accessed data

## Configuration

The loading system can be configured through the `LoadingProvider` in `frontend/contexts/loading-context.tsx`:

- **Default messages**: Customize default loading messages
- **Animation durations**: Adjust loading animation speeds
- **Progress thresholds**: Set progress update intervals
- **Toast positioning**: Configure toast notification placement

## Troubleshooting

### Common Issues

1. **Loading doesn't stop automatically:**
   - Check that dependencies are properly set
   - Ensure the component is unmounting correctly
   - Verify that the loading hook is being used

2. **Multiple loading states conflict:**
   - Use different loading contexts for different operations
   - Ensure loading states are properly scoped
   - Check for conflicting loading providers

3. **Performance issues:**
   - Limit the number of simultaneous loading states
   - Use skeleton loading for large components
   - Implement proper cleanup in useEffect hooks

### Debug Mode

Enable debug logging by setting the environment variable:
```bash
NEXT_PUBLIC_DEBUG_LOADING=true
```

This will log all loading state changes to the console for debugging purposes.


