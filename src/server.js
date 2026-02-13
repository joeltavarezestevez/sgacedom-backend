import https from 'https';
import fs from 'fs';
import app from './app.js';
import { env } from './config/env.js';

const options = {
  key: fs.readFileSync('./src/192.168.100.10+2-key.pem'),
  cert: fs.readFileSync('./src/192.168.100.10+2.pem'),
};

https.createServer(options, app).listen(env.port, '0.0.0.0', () => {
  console.log(`🚀 API HTTPS running on https://192.168.100.10:${env.port}`);
});