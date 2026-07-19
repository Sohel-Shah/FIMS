"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('UNHANDLED REJECTION:', reason);
});
const app_1 = __importDefault(require("./app"));
// Ensure this matches the port you opened in Firewall/used in frontend
// (We used 5001 in previous steps, so I updated it here to 5001)
const PORT = process.env.PORT || 5001;
// CRITICAL: This allows the specific IP 10.1.113.48 to work
const HOST = '0.0.0.0';
app_1.default.listen(Number(PORT), HOST, () => {
    console.log(`-----------------------------------------------`);
    console.log(`🚀 Server is LIVE!`);
    console.log(`🏠 Local:   http://localhost:${PORT}`);
    console.log(`🌐 Network: http://10.1.113.48:${PORT}`); // Use this link on other computers
    console.log(`-----------------------------------------------`);
    // Keep the process alive explicitly
    setInterval(() => {
        // console.log('Heartbeat'); // Uncomment for debugging
    }, 10000);
});
