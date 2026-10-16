import dotenv from "dotenv";
dotenv.config();


process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
});

import os from "os";
import app from "./app";

const PORT = Number(process.env.PORT) || 5001;
const HOST = process.env.HOST || '0.0.0.0';

function getLocalIpAddress(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, HOST, () => {
  const lanIp = getLocalIpAddress();
  console.log(`-----------------------------------------------`);
  console.log(`🚀 Server is LIVE!`);
  console.log(`🏠 Local:   http://localhost:${PORT}`);
  console.log(`🌐 Network: http://${lanIp}:${PORT}`);
  console.log(`-----------------------------------------------`);

  // Keep the process alive explicitly
  setInterval(() => {
    // console.log('Heartbeat'); // Uncomment for debugging
  }, 10000);
});