// api.js
import axios from 'axios';

// ❗ IMPORTANT: Replace this with your computer's IP address
// You can find it by running `ipconfig` (Windows) or `ifconfig` (macOS/Linux) in your terminal.
// Your phone and computer must be on the same Wi-Fi network.
const YOUR_COMPUTER_IP = '172.31.98.43'; // <--- REPLACE THIS

const API_BASE = `http://${YOUR_COMPUTER_IP}:5000`;

const apiClient = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default apiClient;