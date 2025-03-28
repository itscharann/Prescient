import type { Express, Response, NextFunction, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { extractTextFromPdf, saveUploadedFile } from "./services/pdfService";
import { analyzeHealthData } from "./services/openaiService";
import { tokenizeHealthData, getUserTokens, getTokenById, grantDataAccess, TokenType } from "./services/tokenService";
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
  
  // SEI Blockchain token endpoints
  
  // Get all tokens for a user
  app.get('/api/tokens', (req: Request, res: Response) => {
    // In a real app, we would get the user ID from authentication
    const userId = req.query.userId as string || 'anonymous';
    const tokens = getUserTokens(userId);
    
    res.json({
      success: true,
      tokens
    });
  });
  
  // Get details of a specific token
  app.get('/api/tokens/:tokenId', (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const token = getTokenById(tokenId);
    
    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }
    
    res.json({
      success: true,
      token
    });
  });
  
  // Grant access to a token
  app.post('/api/tokens/:tokenId/access', async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const { granteeId, accessType } = req.body;
    
    if (!granteeId || !accessType || !['read', 'write'].includes(accessType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request. Required: granteeId and accessType (read or write)'
      });
    }
    
    try {
      const result = await grantDataAccess(tokenId, granteeId, accessType as 'read' | 'write');
      
      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Token not found or access could not be granted'
        });
      }
      
      res.json({
        success: true,
        message: `${accessType} access granted to ${granteeId} for token ${tokenId}`
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: `Failed to grant access: ${error.message}`
      });
    }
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

      // Process file based on mimetype
      let extractedContent;

      if (req.file.mimetype.includes('pdf')) {
        // Extract text from PDF
        extractedContent = await extractTextFromPdf(req.file.buffer);
        log(`Extracted ${extractedContent.text.length} characters from PDF`, 'pdf-analysis');
      } else if (
        req.file.mimetype.includes('image') || 
        req.file.mimetype.includes('jpeg') || 
        req.file.mimetype.includes('png') || 
        req.file.mimetype.includes('heic')
      ) {
        // For image files, we'll use a placeholder with metadata
        // In a real app, this would use OCR to extract text from images
        extractedContent = {
          text: `Image file uploaded: ${req.file.originalname}. File type: ${req.file.mimetype}. Size: ${req.file.size} bytes.`,
          metadata: {
            title: req.file.originalname,
            pageCount: 1
          }
        };
        log(`Processing image file: ${req.file.originalname}`, 'file-analysis');
      } else {
        // For other file types - placeholder for handling other formats
        extractedContent = {
          text: `File uploaded: ${req.file.originalname}. File type: ${req.file.mimetype}. Size: ${req.file.size} bytes.`,
          metadata: {
            title: req.file.originalname
          }
        };
        log(`Processing generic file: ${req.file.originalname}`, 'file-analysis');
      }

      // Save file for record-keeping (optional)
      const filePath = await saveUploadedFile(req.file.buffer, req.file.originalname);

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
        // Randomize error messages for invalid health data
        const errorMessages = [
          "We need valid health records to provide accurate insights. Please try again.",
          "Our AI is specifically designed to analyze health data. Please upload medical records.",
          "For meaningful analysis, please upload actual health records.",
          "We couldn't detect health data. Please upload medical records for analysis.",
          "Our system works best with genuine health records. Please try uploading medical data."
        ];
        const randomIndex = Math.floor(Math.random() * errorMessages.length);

        return res.status(400).json({ 
          message: errorMessages[randomIndex],
          isValidHealthData: false
        });
      }

      // Tokenize health data on Sei blockchain
      const token = await tokenizeHealthData(
        req.file.buffer,
        'anonymous', // In a real app with authentication, this would be the user ID
        {
          dataType: req.file.mimetype,
          description: `Health record: ${req.file.originalname}`
        }
      );
      log(`Tokenized health data: ${token.tokenId}`, 'blockchain');


      // Analyze the extracted health data
      const analysisResult = await analyzeHealthData(extractedContent.text);
      log(`Analysis completed successfully`, 'routes');

      // Store the report (if you want to keep a record)
      // We're using the in-memory storage for simplicity
      // but in production you'd likely want to persist this to a database

      return res.json({
        success: true,
        analysis: analysisResult.analysis,
        communities: analysisResult.communities,
        token: token.tokenId // Include token ID in the response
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