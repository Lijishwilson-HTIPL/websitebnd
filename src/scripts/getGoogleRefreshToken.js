import { google } from 'googleapis';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const oauth2Client = new google.auth.OAuth2(
  process.env.Client_ID,
  process.env.Client_Secret,
  'https://developers.google.com/oauthplayground' // Using OAuth Playground as a simple redirect for one-time setup
);

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent'
});

console.log('\n--- GOOGLE AUTHORIZATION ---');
console.log('1. Visit this URL in your browser:\n');
console.log(authUrl);
console.log('\n2. After you authorize, you will be redirected to a page that may fail to load.');
console.log('3. LOOK AT THE URL in your browser and COPY the code parameter (e.g., code=4/0Ab...)');
console.log('4. Paste that code here:');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter the code: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    console.log('\n--- SUCCESS! ---');
    console.log('Add the following line to your .env file:\n');
    console.log(`Refresh_Token=${tokens.refresh_token}`);
    console.log('\n------------------');
    rl.close();
  } catch (err) {
    console.error('Error retrieving tokens:', err.message);
    rl.close();
  }
});
