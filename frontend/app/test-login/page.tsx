'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function TestLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { user, isLoading, error, login, clearError } = useAuth();

  const handleTestLogin = async (testEmail: string, testPassword: string) => {
    console.log('🧪 Testing login with:', { testEmail, testPassword });
    clearError();
    
    const success = await login(testEmail, testPassword);
    console.log('📊 Login result:', success);
    
    if (success) {
      console.log('✅ Login successful!');
    } else {
      console.log('❌ Login failed:', error);
    }
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }
    
    console.log('🧪 Manual login with:', { email, password });
    clearError();
    
    const success = await login(email, password);
    console.log('📊 Manual login result:', success);
    
    if (success) {
      console.log('✅ Manual login successful!');
    } else {
      console.log('❌ Manual login failed:', error);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Login Test Page</h1>
        
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-4">Test Credentials</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => handleTestLogin('admin@school.com', 'admin123')}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <strong>Admin</strong><br/>
                admin@school.com / admin123
              </button>
              
              <button
                onClick={() => handleTestLogin('teacher@school.com', 'teacher123')}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <strong>Teacher</strong><br/>
                teacher@school.com / teacher123
              </button>
              
              <button
                onClick={() => handleTestLogin('parent@school.com', 'parent123')}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <strong>Parent</strong><br/>
                parent@school.com / parent123
              </button>
              
              <button
                onClick={() => handleTestLogin('student@school.com', 'student123')}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <strong>Student</strong><br/>
                student@school.com / student123
              </button>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Manual Login</h2>
            <form onSubmit={handleManualLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Enter password"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
              >
                Login
              </button>
            </form>
          </div>

          {error && (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              <strong>Error:</strong> {error}
            </div>
          )}

          {user && (
            <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              <strong>Success!</strong> Logged in as {user.name} ({user.role})
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Current State</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify({ user, isLoading, error }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
