import axios from 'axios';

// This is the key component. It's pre-configured to talk to your Python backend.
const nlqApiClient = axios.create({
  baseURL: process.env.NLQ_SAAS_API_URL, // e.g., 'http://localhost:8000'
  headers: {
    'Content-Type': 'application/json',
    // 'X-Internal-API-Key': process.env.INTERNAL_API_KEY 
  }
});

export default nlqApiClient