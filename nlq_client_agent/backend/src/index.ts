import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {authRoutes} from './routes/auth';
import {nlqRoutes} from './routes/nlq';
import {orgRoutes} from './routes/organization';

dotenv.config({ path: '../.env' }); // Load .env from the parent directory

const app = express();
app.use(cors());
app.use(express.json());

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/nlq', nlqRoutes);
app.use('/api/organization', orgRoutes);

const PORT = process.env.CLIENT_AGENT_PORT || 4000;
app.listen(PORT, () => {
  console.log(`Client Agent Backend is running on port ${PORT}`);
});