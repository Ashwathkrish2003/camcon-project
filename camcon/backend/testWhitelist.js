async function testWhitelist() {
  const baseUrl = 'http://localhost:5000/api/v1/users';
  
  // Test case 1: Authorized Email (should succeed or say user exists)
  const authEmail = '  311822104005@msajce-edu.in  ';
  const testPassword = 'password123';

  console.log('--- Testing Login with Authorized email (extra spaces) ---');
  try {
    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        collegeEmail: authEmail,
        password: testPassword
      })
    });
    const loginData = await loginRes.json();
    console.log('Login Status:', loginRes.status);
    console.log('Login Response:', loginData);
  } catch (error) {
    console.log('Login Error:', error.message);
  }

  // Test case 2: Unauthorized Email (should return "Invalid email")
  const unauthEmail = '  stranger@danger.com  ';

  console.log('\n--- Testing Login with Unauthorized email ---');
  try {
    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        collegeEmail: unauthEmail,
        password: testPassword
      })
    });
    const loginData = await loginRes.json();
    console.log('Login Status:', loginRes.status);
    console.log('Login Response:', loginData);
  } catch (error) {
    console.log('Login Error:', error.message);
  }
}

testWhitelist();
