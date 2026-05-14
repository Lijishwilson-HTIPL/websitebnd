import fetch from 'node-fetch';

async function testProfessionalTemplates() {
  console.log('--- Testing Full Form Submission (Hephzibah Technologies Website Flow) ---');

  const leadData = {
    firstName: 'Lijish',
    lastName: 'Wilson',
    email: `lijis@mailinator.com`,
    mobileNumber: '+91 555 444 2232',
    organization: 'Test Org',
    orgType: 'CRO / CDMO',
    role: 'Product Manager',
    interest: 'Life Science AI Product Development',
    message: 'We are looking for a comprehensive AI solution for our drug discovery pipeline.',
    contactPreference: 'Phone Call',
    referral: 'Social Media'
  };

  const response = await fetch('http://localhost:5010/create-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(leadData)
  });

  const result = await response.json();
  console.log('Result:', JSON.stringify(result, null, 2));
}

testProfessionalTemplates();
