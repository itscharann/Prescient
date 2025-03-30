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
        // For image files: let's just provide the binary data description now
        // In a production app, this would use a proper OCR service
        // For now, we're just explaining to the user that we've received the image
        // but actual text extraction would require an OCR API integration
        extractedContent = {
          text: `This appears to be an image file (${req.file.mimetype}) which may contain health data, but we need OCR capabilities to extract text from images. An image was uploaded (${req.file.originalname}, ${req.file.size} bytes) but we cannot parse its content without specialized OCR services. In a production environment, we would use Google Cloud Vision, Amazon Textract, or similar OCR service to extract the medical information from this image.`,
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
      // Enhanced validation to look for common medical terms and patterns
      const medicalTerms = [
        'blood', 'cholesterol', 'glucose', 'pressure', 'bmi', 'vitamin',
        'hemoglobin', 'test', 'result', 'lab', 'diagnosis', 'thyroid', 'urine',
        'patient', 'doctor', 'hospital', 'clinic', 'medical', 'health', 'report',
        'sugar', 'lipid', 'sodium', 'potassium', 'calcium', 'protein', 'albumin',
        'creatinine', 'platelets', 'wbc', 'rbc', 'hematocrit', 'white blood',
        'red blood', 'heart rate', 'temperature', 'examination', 'pulse',
        'respiratory', 'oxygen', 'saturation', 'assessment', 'treatment', 'plan',
        'findings', 'medication', 'follow-up', 'referral', 'mg/dl', 'mmol/l',
        'g/dl', 'mmhg', 'bpm', 'fasting'
      ];

      // Look for numeric patterns with units or reference ranges typical in medical reports
      const medicalPatterns = [
        /\d+[\s]?mg\/dl/i,
        /\d+[\s]?mmol\/l/i,
        /\d+[\s]?g\/dl/i,
        /\d+\/\d+[\s]?mmhg/i,
        /\d+[\s]?bpm/i,
        /\d+[\s]?kg/i,
        /\d+[\s]?lb/i,
        /\d+[\s]?cm/i,
        /\d+[\s]?miu\/l/i,
        /reference range/i,
        /normal range/i,
        /\[\s*\d+\s*-\s*\d+\s*\]/i, // Pattern for [min-max] reference ranges
        /high|low|normal|elevated|critical|abnormal/i
      ];

      const textLower = extractedContent.text.toLowerCase();
      
      // Check for medical terms presence
      const hasHealthTerms = medicalTerms.some(term => textLower.includes(term));
      
      // Check for medical patterns presence
      const hasHealthPatterns = medicalPatterns.some(pattern => pattern.test(extractedContent.text));
      
      // Combined check for health content validity
      const hasHealthContent = hasHealthTerms && (hasHealthPatterns || 
                                                 textLower.includes('diagnosis') || 
                                                 textLower.includes('assessment') ||
                                                 textLower.includes('laboratory'));

      if (!hasHealthContent) {
        const errorMessages = [
          "We need valid health records to provide accurate insights. Please try again with medical test results or reports.",
          "Our AI is specifically designed to analyze health data. Please upload medical records containing test results.",
          "For meaningful analysis, please upload actual health records with lab values or clinical assessments.",
          "We couldn't detect health data in your upload. Please upload medical records for detailed analysis.",
          "Our system works best with genuine health records containing medical data. Please try uploading clinical reports or lab results."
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


      // Analyze the extracted health data using AI
      try {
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
      } catch (aiError: any) {
        // Check if the error is indicating this isn't valid health data
        if (aiError.message && (
          aiError.message.includes("invalid health data") || 
          aiError.message.includes("not valid health data")
        )) {
          log(`AI detected non-health data: ${aiError.message}`, 'routes');
          return res.status(400).json({ 
            message: "Our AI could not identify this as valid health data. Please upload medical records containing test results or clinical assessments.",
            isValidHealthData: false
          });
        }
        
        // Check if it's an API key related error
        if (aiError.message && aiError.message.includes("API key")) {
          log(`OpenAI API key issue: ${aiError.message}`, 'routes');
          throw new Error("Health analysis service unavailable. Please try again later.");
        }
        
        // Otherwise, rethrow the error for the general handler
        throw aiError;
      }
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