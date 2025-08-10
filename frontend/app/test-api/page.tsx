'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';

export default function TestApiPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testLogin = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🧪 Testing API connection...');
      const response = await apiClient.login('teacher@school.com', 'teacher123');
      
      console.log('📊 API Response:', response);
      setResult(response);
      
      if (response.success) {
        console.log('✅ Login successful!');
      } else {
        console.log('❌ Login failed:', response.error);
        setError(response.error || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Test failed:', error);
      setError(error instanceof Error ? error.message : 'Test failed');
    } finally {
      setLoading(false);
    }
  };

  const testHealth = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🏥 Testing health endpoint...');
      const response = await fetch('http://localhost:5000/health');
      const data = await response.json();
      
      console.log('📊 Health Response:', data);
      setResult({ success: response.ok, data });
      
      if (response.ok) {
        console.log('✅ Health check successful!');
      } else {
        console.log('❌ Health check failed');
        setError('Health check failed');
      }
    } catch (error) {
      console.error('❌ Health test failed:', error);
      setError(error instanceof Error ? error.message : 'Health test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Connection Test</h1>
        
        <div className="space-y-4">
          <button
            onClick={testHealth}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50 mr-4"
          >
            {loading ? 'Testing...' : 'Test Health API'}
          </button>
          
          <button
            onClick={testLogin}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Login API'}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              <strong>Error:</strong> {error}
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 bg-gray-100 border border-gray-400 rounded">
              <h3 className="font-bold mb-2">Result:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
