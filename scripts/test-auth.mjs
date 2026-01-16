const BASE_URL = 'http://localhost:3000/api';

async function testAuth() {
  console.log('--- Starting Auth Integration Test ---');

  const email = `testuser_${Date.now()}@example.com`;
  const password = 'password123';
  const name = 'Test User';

  // 1. Register
  console.log(`\n1. Registering user: ${email}`);
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, confirmPassword: password })
  });
  
  if (regRes.status !== 201) {
    console.error('Registration failed:', await regRes.text());
    return;
  }
  console.log('Registration successful');

  // 2. Login
  console.log('\n2. Logging in...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (loginRes.status !== 200) {
    console.error('Login failed:', await loginRes.text());
    return;
  }
  
  const loginData = await loginRes.json();
  console.log('Login successful. User:', loginData.user.name);
  
  // Extract cookies (Note: In a real script with node-fetch, we'd need to handle cookie jar manually, 
  // but standard fetch in Node 18+ doesn't persist cookies automatically without a jar. 
  // This script is illustrative or requires a fetch wrapper that handles Set-Cookie. 
  // For simplicity, we just check the status here. 
  // To truly test protected routes, we need the cookies.)
  
  const cookies = loginRes.headers.get('set-cookie');
  console.log('Cookies received:', cookies ? 'Yes' : 'No');

  // 3. Logout
  console.log('\n3. Logging out...');
  // We need to pass the cookies back. 
  const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: { 
        'Cookie': cookies || '' 
    }
  });
  
  if (logoutRes.status === 200) {
      console.log('Logout successful');
  } else {
      console.error('Logout failed');
  }

  console.log('\n--- Test Complete ---');
}

testAuth();
