import express from 'express';
import { addMonitor, getMonitoredEmails } from '../controllers/breachController.js';
import { isAuth } from '../Middleware/isAuth.js';

const router = express.Router();

// Matches /api/breach/add
router.post('/add', isAuth, addMonitor);

// Matches /api/breach/monitored
router.get('/monitored', isAuth, getMonitoredEmails);

export default router;