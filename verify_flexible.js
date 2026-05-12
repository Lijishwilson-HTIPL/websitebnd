import fetch from 'node-fetch';

async function testFlexibleMapping() {
  console.log('--- Testing lowercase fields (JSON) ---');
  const res1 = await fetch('http://localhost:5010/create-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstname: 'Lowercase',
      lastname: 'User',
      email: `lower_${Date.now()}@example.com`,
      phone: '9999999999',
      orgType: 'Startup',
      interest: 'Consulting'
    })
  });
  console.log(await res1.json());

  console.log('\n--- Testing urlencoded (Form) output ---');
  const res2 = await fetch('http://localhost:5010/create-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      firstName: 'Form',
      lastName: 'Submit',
      email: `form_${Date.now()}@example.com`,
      mobileNumber: '8888888888',
      organization: 'Form Org',
      interest: 'Verification'
    }).toString()
  });
  console.log(await res2.json());
}

testFlexibleMapping();
