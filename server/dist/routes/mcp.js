import { Router } from 'express';
import { swiggyMcpService } from '../services/swiggyMcp.js';
export const mcpRouter = Router();
mcpRouter.get('/status', (_req, res) => {
    res.json(swiggyMcpService.getStatus());
});
mcpRouter.get('/discover', async (req, res, next) => {
    try {
        const campus = typeof req.query.campus === 'string' ? req.query.campus : 'RGIPT';
        const result = await swiggyMcpService.discoverRestaurants(campus);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
});
