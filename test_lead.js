import fetch from 'node-fetch';

async function testLead() {
  const response = await fetch('http://localhost:5010/create-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Test',
      lastName: 'User',
      email: `test_${Date.now()}@example.com`,
      phone: '1234567890',
      organization: 'Diagnostic Test',
      interest: 'System Verification',
      message: 'Testing dashboard and templates'
    })
  });
  const data = await response.json();
  console.log(data);
}

testLead();
