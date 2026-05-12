import { createMeetLink } from './src/utils/googleMeetClient.js';

async function test() {
  console.log('Testing Meet Link Creation...');
  const link = await createMeetLink({
    date: '2026-04-14',
    time: '10:00 AM',
    duration: '30',
    name: 'Test Setup',
    email: 'test@example.com',
    topic: 'Testing'
  });
  console.log('Resulting Link:', link);
}

test();
