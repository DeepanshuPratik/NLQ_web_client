import { Router, Request, Response } from 'express';
import nlqApiClient from '../services/nlqApiService';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// This route is protected by our own auth middleware
router.post('/query', authMiddleware, async (req: Request, res: Response) => {
  try {
    // The user's request from the React frontend
    const { natural_language_query, provider_selected, model_selected } = req.body;
    
    // The user's identity comes from the JWT they provided to THIS backend
    const organization_id = req.user.organizationId; // Assuming authMiddleware adds this

    // Make the secure, server-to-server call to the Python backend
    const response = await nlqApiClient.post('/api/v1/nlq/query', {
      natural_language_query,
      provider_selected,
      model_selected,
      organization_id, // Pass the org ID from the authenticated session
    });

    // Send the Python backend's response back to the React frontend
    res.json(response.data);
  } catch (error: any) {
    // Forward the error from the Python API
    res.status(error.response?.status || 500).json(error.response?.data || { message: 'An internal error occurred' });
  }
});

export default router;