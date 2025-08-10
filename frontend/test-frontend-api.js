// Test script to simulate frontend API client behavior
const API_BASE_URL = 'http://localhost:5000/api';

class TestApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`,
          errors: data.errors,
        };
      }

      return {
        success: true,
        data: data.data || data,
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }
}

async function testFrontendApi() {
  const apiClient = new TestApiClient(API_BASE_URL);
  
  console.log('🧪 Testing frontend API client...');
  
  try {
    const response = await apiClient.login('admin@school.com', 'admin123');
    
    console.log('📊 API Response:', response);
    
    if (response.success && response.data) {
      const { user, token } = response.data;
      console.log('✅ Login successful!');
      console.log('👤 User:', user);
      console.log('🔑 Token:', token ? 'Present' : 'Missing');
      
      // Test the structure that the frontend expects
      if (user && token) {
        console.log('✅ Data structure matches frontend expectations!');
      } else {
        console.log('❌ Data structure mismatch!');
      }
    } else {
      console.log('❌ Login failed:', response.error);
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testFrontendApi();



