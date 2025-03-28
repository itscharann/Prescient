import type { Express, Response, NextFunction, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { extractTextFromPdf, saveUploadedFile } from "./services/pdfService";
import { analyzeHealthData } from "./services/openaiService";
import multer from "multer";
import { log } from "./vite";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // File upload and analysis endpoint
  app.post('/api/health/analyze', upload.single('file'), async (req: Request, res: Response) => {
    try {
      log(`Received request to /api/health/analyze`, 'routes');
      
      if (!req.file) {
        log(`No file found in request`, 'routes');
        console.log('Request body:', req.body);
        console.log('Request files:', req.files);
        console.log('Request headers:', req.headers);
        return res.status(400).json({ message: 'No file uploaded' });
      }

      log(`File received: ${req.file.originalname}, ${req.file.mimetype}, ${req.file.size} bytes`, 'routes');

      // Check file type
      if (!req.file.mimetype.includes('pdf')) {
        return res.status(400).json({ message: 'Only PDF files are accepted' });
      }

      // Extract text from PDF
      const extractedContent = await extractTextFromPdf(req.file.buffer);
      
      // Save file for record-keeping (optional)
      const filePath = await saveUploadedFile(req.file.buffer, req.file.originalname);
      
      log(`Extracted ${extractedContent.text.length} characters from PDF`, 'pdf-analysis');
      
      // Validate if this is actually health-related data
      // Simple validation to look for common medical terms
      const medicalTerms = [
        'blood', 'cholesterol', 'glucose', 'pressure', 'bmi', 'vitamin',
        'hemoglobin', 'test', 'result', 'lab', 'diagnosis', 'thyroid', 'urine',
        'patient', 'doctor', 'hospital', 'clinic', 'medical', 'health'
      ];
      
      const textLower = extractedContent.text.toLowerCase();
      const hasHealthContent = medicalTerms.some(term => textLower.includes(term));
      
      if (!hasHealthContent) {
        return res.status(400).json({ 
          message: 'Haha! Caught you there! Please upload valid health records!',
          isValidHealthData: false
        });
      }
      
      // Analyze the extracted health data
      const analysisResult = await analyzeHealthData(extractedContent.text);
      log(`Analysis completed successfully`, 'routes');

      // Store the report (if you want to keep a record)
      // We're using the in-memory storage for simplicity
      // but in production you'd likely want to persist this to a database
      
      return res.json({
        success: true,
        analysis: analysisResult.analysis,
        communities: analysisResult.communities
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      log(`Error in file analysis: ${errorMessage}`, 'routes');
      return res.status(500).json({ 
        message: 'Failed to process health data', 
        error: errorMessage 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
