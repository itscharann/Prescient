import { Router, Request, Response } from 'express';
import { 
  getAnalyticsSummary, 
  exportAnalysisResultsToCSV, 
  exportFileUploadsToCSV 
} from '../services/analyticsService';
import { getWaitlistEntries } from '../services/sheetsService';
import fs from 'fs';
import path from 'path';
import { log } from '../vite';

const router = Router();

// Admin authentication middleware (simplified for demonstration)
// In a production environment, use proper authentication
const authMiddleware = (req: Request, res: Response, next: Function) => {
  // Simple API key check - in production, use proper authentication
  const apiKey = req.headers['x-api-key'];
  
  // This is a very basic check - use a more secure method in production
  if (apiKey === 'admin-secret-key') {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Get analytics summary
router.get('/summary', authMiddleware, async (req: Request, res: Response) => {
  try {
    const summary = await getAnalyticsSummary();
    res.json(summary);
  } catch (error) {
    log(`Error getting analytics summary: ${error}`, 'admin');
    res.status(500).json({ error: 'Failed to get analytics summary' });
  }
});

// Export analysis results to CSV
router.get('/export/analysis', authMiddleware, async (req: Request, res: Response) => {
  try {
    const csvFilePath = await exportAnalysisResultsToCSV();
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="analysis_results_${Date.now()}.csv"`);
    
    // Send the file
    const fileStream = fs.createReadStream(csvFilePath);
    fileStream.pipe(res);
    
    // Delete the file after sending (optional)
    fileStream.on('end', () => {
      fs.unlink(csvFilePath, (err) => {
        if (err) console.error('Error deleting temporary CSV file:', err);
      });
    });
  } catch (error) {
    log(`Error exporting analysis results: ${error}`, 'admin');
    res.status(500).json({ error: 'Failed to export analysis results' });
  }
});

// Export file uploads to CSV
router.get('/export/uploads', authMiddleware, async (req: Request, res: Response) => {
  try {
    const csvFilePath = await exportFileUploadsToCSV();
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="file_uploads_${Date.now()}.csv"`);
    
    // Send the file
    const fileStream = fs.createReadStream(csvFilePath);
    fileStream.pipe(res);
    
    // Delete the file after sending (optional)
    fileStream.on('end', () => {
      fs.unlink(csvFilePath, (err) => {
        if (err) console.error('Error deleting temporary CSV file:', err);
      });
    });
  } catch (error) {
    log(`Error exporting file uploads: ${error}`, 'admin');
    res.status(500).json({ error: 'Failed to export file uploads' });
  }
});

// Get raw logs
router.get('/logs/:type', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { type } = req.params;
    let filePath = '';
    
    // Determine which log file to send
    if (type === 'visitors') {
      filePath = path.join(process.cwd(), 'analytics', 'visitors.json');
    } else if (type === 'uploads') {
      filePath = path.join(process.cwd(), 'analytics', 'uploads.json');
    } else if (type === 'analysis') {
      filePath = path.join(process.cwd(), 'analytics', 'analysis_results.json');
    } else {
      return res.status(400).json({ error: 'Invalid log type' });
    }
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Log file not found' });
    }
    
    // Read and send the file
    const data = fs.readFileSync(filePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    log(`Error retrieving log data: ${error}`, 'admin');
    res.status(500).json({ error: 'Failed to retrieve log data' });
  }
});

// Get all waitlist entries
router.get('/waitlist', authMiddleware, async (req: Request, res: Response) => {
  try {
    // Get waitlist entries from memory
    const entries = getWaitlistEntries();
    
    res.json({
      success: true,
      count: entries.length,
      entries
    });
  } catch (error) {
    log(`Error retrieving waitlist entries: ${error}`, 'admin');
    res.status(500).json({ error: 'Failed to retrieve waitlist entries' });
  }
});

export default router;