import type { Express, Response, NextFunction, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { extractTextFromPdf, saveUploadedFile, detectLanguageAndDirection } from "./services/pdfService";
import { analyzeHealthData } from "./services/openaiService";
import { tokenizeHealthData, getUserTokens, getTokenById, grantDataAccess, TokenType } from "./services/tokenService";
import { logVisitor, logFileUpload, logAnalysisResult } from "./services/analyticsService";
import { addToWaitlist } from "./services/sheetsService";
import adminRoutes from "./routes/adminRoutes";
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
  // Visitor tracking middleware
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    // Skip tracking for certain endpoints to avoid excessive logging
    if (!req.path.includes('/static/') && 
        !req.path.includes('/assets/') && 
        !req.path.includes('/favicon.ico')) {
      await logVisitor(req);
    }
    next();
  });

  // Register admin routes
  app.use('/api/admin', adminRoutes);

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
        log(`Processing image file: ${req.file.originalname}`, 'file-analysis');
        
        // For image files: we'll send the base64 encoded image to the AI analysis directly
        // and let it attempt to extract health data from the image
        const base64Image = req.file.buffer.toString('base64');
        
        // Determine image type from mimetype
        let imageType = 'png';
        if (req.file.mimetype.includes('jpeg') || req.file.mimetype.includes('jpg')) {
          imageType = 'jpeg';
        } else if (req.file.mimetype.includes('png')) {
          imageType = 'png';
        } else if (req.file.mimetype.includes('heic')) {
          imageType = 'heic';
        } else if (req.file.mimetype.includes('gif')) {
          imageType = 'gif';
        } else if (req.file.mimetype.includes('webp')) {
          imageType = 'webp';
        } else if (req.file.mimetype.includes('bmp')) {
          imageType = 'bmp';
        }
        
        // For images, we can't detect the language before analysis, but we can 
        // infer information based on the filename and provide hints
        let language = 'unknown';
        let direction: 'ltr' | 'rtl' | 'auto' = 'ltr';

        // Check filename for potential language hints
        const filename = req.file.originalname.toLowerCase();
        if (filename.includes('arabic') || filename.includes('عربي')) {
          language = 'arabic';
          direction = 'rtl';
        } else if (filename.includes('hebrew') || filename.includes('עברית')) {
          language = 'hebrew';
          direction = 'rtl';
        } else if (filename.includes('chinese') || filename.includes('中文')) {
          language = 'chinese';
        } else if (filename.includes('japanese') || filename.includes('日本語')) {
          language = 'japanese';
        } else if (filename.includes('korean') || filename.includes('한국어')) {
          language = 'korean';
        } else if (filename.includes('russian') || filename.includes('русский')) {
          language = 'russian';
        } else if (filename.includes('hindi') || filename.includes('हिन्दी')) {
          language = 'hindi';
        } else if (filename.includes('thai') || filename.includes('ไทย')) {
          language = 'thai';
        }

        log(`Image file language hint from filename: ${language}, direction: ${direction}`, 'file-analysis');

        // We'll include a small text description for metadata
        extractedContent = {
          text: `Health data image: ${req.file.originalname}. Please analyze this image for health data and extract any visible lab results, measurements, or medical information.`,
          metadata: {
            title: req.file.originalname,
            pageCount: 1,
            isImage: true,
            imageType: imageType,
            imageData: base64Image,
            language: language,
            direction: direction
          }
        };
      } else {
        // For other file types, use our text extraction and language detection
        try {
          // Extract text and metadata (with language detection)
          extractedContent = await extractTextFromPdf(req.file.buffer);
          
          // Add additional metadata
          extractedContent.metadata.title = extractedContent.metadata.title || req.file.originalname;
          
          log(`Processed file: ${req.file.originalname}, detected language: ${extractedContent.metadata.language || 'unknown'}`, 'file-analysis');
        } catch (error) {
          // If PDF extraction fails, use a basic text approach with language detection
          let fileText = '';
          
          // Try to convert buffer to text, assuming UTF-8 encoding first
          try {
            fileText = req.file.buffer.toString('utf-8');
          } catch (e) {
            // If UTF-8 fails, try a more general approach
            fileText = req.file.buffer.toString('latin1');
          }
          
          const { language, direction } = detectLanguageAndDirection(fileText);
          
          extractedContent = {
            text: fileText,
            metadata: {
              title: req.file.originalname,
              language,
              direction
            }
          };
          
          log(`Processing generic file: ${req.file.originalname}, detected language: ${language}`, 'file-analysis');
        }
      }

      // Save file for record-keeping (optional)
      const filePath = await saveUploadedFile(req.file.buffer, req.file.originalname);
      
      // Log the file upload for analytics
      const uploadId = await logFileUpload(
        req, 
        req.file.originalname, 
        req.file.mimetype, 
        req.file.size, 
        extractedContent.metadata?.language, 
        extractedContent.metadata?.direction
      );

      // For image files, we'll bypass the initial validation and let the AI do the extraction and validation
      const isImageFile = req.file.mimetype.includes('image') ||
                          req.file.mimetype.includes('jpeg') || 
                          req.file.mimetype.includes('png') || 
                          req.file.mimetype.includes('heic');
                          
      // Only perform initial validation for non-image files
      if (!isImageFile) {
        // Validate if this is actually health-related data
        // Enhanced validation to look for common medical terms and patterns in multiple languages
        const medicalTerms = [
          // English terms
          'blood', 'cholesterol', 'glucose', 'pressure', 'bmi', 'vitamin',
          'hemoglobin', 'test', 'result', 'lab', 'diagnosis', 'thyroid', 'urine',
          'patient', 'doctor', 'hospital', 'clinic', 'medical', 'health', 'report',
          'sugar', 'lipid', 'sodium', 'potassium', 'calcium', 'protein', 'albumin',
          'creatinine', 'platelets', 'wbc', 'rbc', 'hematocrit', 'white blood',
          'red blood', 'heart rate', 'temperature', 'examination', 'pulse',
          'respiratory', 'oxygen', 'saturation', 'assessment', 'treatment', 'plan',
          'findings', 'medication', 'follow-up', 'referral', 'mg/dl', 'mmol/l',
          'g/dl', 'mmhg', 'bpm', 'fasting',
          
          // Spanish terms
          'sangre', 'colesterol', 'glucosa', 'presión', 'vitamina', 'hemoglobina', 
          'prueba', 'resultado', 'laboratorio', 'diagnóstico', 'tiroides', 'orina',
          'paciente', 'médico', 'doctor', 'hospital', 'clínica', 'salud', 'informe',
          
          // French terms
          'sang', 'cholestérol', 'glucose', 'pression', 'vitamine', 'hémoglobine',
          'test', 'résultat', 'laboratoire', 'diagnostic', 'thyroïde', 'urine',
          'patient', 'médecin', 'docteur', 'hôpital', 'clinique', 'santé', 'rapport',
          
          // German terms
          'blut', 'cholesterin', 'glukose', 'druck', 'vitamin', 'hämoglobin',
          'test', 'ergebnis', 'labor', 'diagnose', 'schilddrüse', 'urin',
          'patient', 'arzt', 'doktor', 'krankenhaus', 'klinik', 'gesundheit', 'bericht',
          
          // Arabic terms (romanized)
          'dam', 'cholesterol', 'sokkar', 'daght', 'vitamin', 'hemoglobin',
          'taqrir', 'nateeja', 'mokhtar', 'tashkhis', 'daraqia', 'bol',
          'mareed', 'tabib', 'doctoor', 'mustashfa', 'seha', 'taqrir',
          
          // Chinese terms (romanized)
          'xue', 'gao', 'tang', 'ya', 'wei', 'xue hong', 
          'jian cha', 'jie guo', 'shi yan', 'zhen duan', 'jian', 'niao',
          'bing ren', 'yi sheng', 'yi yuan', 'bao gao',
          
          // Japanese terms (romanized)
          'ketsueki', 'korusuterooru', 'gurukosu', 'atsu', 'bitamin', 'hemogurobin',
          'kensa', 'kekka', 'rinshou', 'shindan', 'koujousen', 'nyou',
          'kanja', 'ishi', 'byouin', 'kurinikku', 'kenkou', 'houkoku',
          
          // Russian terms (romanized)
          'krov', 'kholesterin', 'glyukoza', 'davleniye', 'vitamin', 'gemoglobin',
          'test', 'rezultat', 'laboratoriya', 'diagnoz', 'schitovidnaya', 'mocha',
          'patsiyent', 'vrach', 'doktor', 'bolnitsa', 'klinika', 'zdorovye', 'otchet',
          
          // Hindi terms (romanized)
          'rakt', 'kolesterol', 'glucose', 'dabaav', 'vitamin', 'hemoglobin',
          'pareekshan', 'parinaam', 'prayogshala', 'nidan', 'thyroid', 'mutra',
          'rogee', 'chikitsak', 'doctor', 'aspatal', 'clinic', 'swasthya', 'report'
        ];

        // Look for numeric patterns with units or reference ranges typical in medical reports
        const medicalPatterns = [
          // Standard units
          /\d+[\s]?mg\/dl/i,
          /\d+[\s]?mmol\/l/i,
          /\d+[\s]?g\/dl/i,
          /\d+\/\d+[\s]?mmhg/i,
          /\d+[\s]?bpm/i,
          /\d+[\s]?kg/i,
          /\d+[\s]?lb/i,
          /\d+[\s]?cm/i,
          /\d+[\s]?miu\/l/i,
          /\d+[\s]?u\/l/i,
          /\d+[\s]?ng\/ml/i,
          /\d+[\s]?pg\/ml/i,
          /\d+[\s]?mcg\/dl/i,
          /\d+[\s]?pmol\/l/i,
          /\d+[\s]?nmol\/l/i,
          /\d+[\s]?meq\/l/i,
          /\d+[\s]?mm\/h/i, // ESR unit
          
          // International unit variants
          /\d+[\s]?мг\/дл/i, // Russian mg/dl
          /\d+[\s]?ммоль\/л/i, // Russian mmol/l
          /\d+[\s]?г\/дл/i, // Russian g/dl
          /\d+[\s]?毫克\/分升/i, // Chinese mg/dl
          /\d+[\s]?毫摩尔\/升/i, // Chinese mmol/l
          /\d+[\s]?克\/分升/i, // Chinese g/dl
          /\d+[\s]?マイクログラム\/デシリットル/i, // Japanese mcg/dl
          
          // Reference range patterns
          /reference range/i,
          /normal range/i,
          /rango normal/i, // Spanish
          /plage normale/i, // French 
          /normbereich/i, // German
          /范围正常/i, // Chinese
          /基準範囲/i, // Japanese
          /нормальный диапазон/i, // Russian
          
          // Range formats
          /\[\s*\d+\s*-\s*\d+\s*\]/i, // [min-max]
          /\(\s*\d+\s*-\s*\d+\s*\)/i, // (min-max)
          /\d+\s*[-~]\s*\d+/i, // min-max or min~max
          /\d+\s*[至到]\s*\d+/i, // Chinese range format
          
          // Result qualifiers in various languages
          /high|low|normal|elevated|critical|abnormal/i, // English
          /alto|bajo|normal|elevado|crítico|anormal/i, // Spanish
          /haut|bas|normal|élevé|critique|anormal/i, // French
          /hoch|niedrig|normal|erhöht|kritisch|abnormal/i, // German
          /高|低|正常|升高|危急|异常/i, // Chinese simplified
          /高い|低い|正常|上昇|臨界|異常/i, // Japanese
          /высокий|низкий|нормальный|повышенный|критический|ненормальный/i, // Russian
          /उच्च|कम|सामान्य|बढ़ा हुआ|नाजुक|असामान्य/i // Hindi
        ];

        const textLower = extractedContent.text.toLowerCase();
        
        // Check for medical terms presence
        const hasHealthTerms = medicalTerms.some(term => textLower.includes(term));
        
        // Check for medical patterns presence
        const hasHealthPatterns = medicalPatterns.some(pattern => pattern.test(extractedContent.text));
        
        // Additional common medical document terms in multiple languages
        const medicalDocTerms = [
          // English
          'diagnosis', 'assessment', 'laboratory', 'lab report', 'medical record',
          // Spanish
          'diagnóstico', 'evaluación', 'laboratorio', 'informe de laboratorio', 
          // French
          'diagnostic', 'évaluation', 'laboratoire', 'rapport de laboratoire',
          // German
          'diagnose', 'beurteilung', 'labor', 'laborbericht',
          // Arabic (romanized)
          'tashkhis', 'taqyim', 'mukhtar', 'taqrir mukhtar',
          // Chinese (simplified)
          '诊断', '评估', '实验室', '化验报告',
          // Japanese
          '診断', '評価', '検査室', '検査報告書',
          // Russian
          'диагноз', 'оценка', 'лаборатория', 'отчет лаборатории',
          // Hindi (romanized)
          'nidan', 'mulyankan', 'prayogshala', 'prayogshala report'
        ];
        
        // Check for any of these key medical document terms
        const hasDocTerms = medicalDocTerms.some(term => textLower.includes(term));
        
        // Combined check for health content validity - must have medical terms AND 
        // either medical patterns OR key document terms
        const hasHealthContent = hasHealthTerms && (hasHealthPatterns || hasDocTerms);

        if (!hasHealthContent) {
          const errorMessages = [
            "Uh-oh! That file looks about as healthy as a donut. Try a valid health record.",
            "Hmm... this doesn't seem like a valid health record?",
            "Oops! That file's feeling under the weather. Try uploading a real health record.",
            "Not quite! This file isn't passing its own health check. Give it another shot.",
            "Hmm… this doesn't look like a health record—unless your doctor writes in emojis?"
          ];
          const randomIndex = Math.floor(Math.random() * errorMessages.length);

          return res.status(400).json({ 
            message: errorMessages[randomIndex],
            isValidHealthData: false
          });
        }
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
        // Capture the start time for performance tracking
        const startTime = Date.now();
        
        // Pass both the text and metadata to the analysis function
        const analysisResult = await analyzeHealthData(extractedContent.text, extractedContent.metadata);
        log(`Analysis completed successfully`, 'routes');
        
        // Calculate processing time
        const processingTime = Date.now() - startTime;
        
        // Log the successful analysis
        await logAnalysisResult(
          uploadId,
          req.file.originalname,
          true, // success
          analysisResult.analysis.summary,
          token.tokenId,
          undefined, // no error
          processingTime
        );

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
          
          // Log the failed analysis due to invalid health data
          await logAnalysisResult(
            uploadId,
            req.file.originalname,
            false, // failed
            undefined, // no summary
            token.tokenId,
            "Invalid health data detected by AI"
          );
          
          return res.status(400).json({ 
            message: "Hmm, our AI is squinting at this file and can't seem to find any health data. Please try uploading a proper medical report instead.",
            isValidHealthData: false
          });
        }
        
        // Check if it's an API key related error
        if (aiError.message && aiError.message.includes("API key")) {
          log(`OpenAI API key issue: ${aiError.message}`, 'routes');
          
          // Log the failed analysis due to API key issue
          await logAnalysisResult(
            uploadId,
            req.file.originalname,
            false, // failed
            undefined, // no summary
            token.tokenId,
            "API key error: " + aiError.message
          );
          
          throw new Error("Health analysis service unavailable. Please try again later.");
        }
        
        // Log other AI errors
        await logAnalysisResult(
          uploadId,
          req.file.originalname,
          false, // failed
          undefined, // no summary
          token.tokenId,
          "AI error: " + aiError.message
        );
        
        // Otherwise, rethrow the error for the general handler
        throw aiError;
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      log(`Error in file analysis: ${errorMessage}`, 'routes');
      
      // Check if this is an invalid health data error that wasn't caught earlier
      if (errorMessage.includes("Invalid health data") || errorMessage.includes("not valid health data")) {
        // Log this validation failure
        if (req.file) {
          await logAnalysisResult(
            req.file.originalname, // Use filename as ID if uploadId is not available
            req.file.originalname,
            false, // failed
            undefined, // no summary
            undefined, // likely no token created yet 
            "Invalid health data: " + errorMessage
          );
        }
        
        return res.status(400).json({ 
          message: "Hmm, our AI is squinting at this file and can't seem to find any health data. Please try uploading a proper medical report instead.",
          isValidHealthData: false
        });
      }
      
      // Log general error
      if (req.file) {
        await logAnalysisResult(
          req.file.originalname, // Use filename as ID if uploadId is not available
          req.file.originalname,
          false, // failed
          undefined, // no summary
          undefined, // may not have token yet
          "Processing error: " + errorMessage
        );
      }
      
      return res.status(500).json({ 
        message: 'Failed to process health data', 
        error: errorMessage 
      });
    }
  });

  // Waitlist endpoint for email collection
  app.post('/api/waitlist/join', async (req: Request, res: Response) => {
    try {
      log(`Received waitlist request with body: ${JSON.stringify(req.body)}`, 'waitlist');
      const { email } = req.body;
      
      if (!email || typeof email !== 'string' || !email.includes('@')) {
        log(`Invalid email format: ${email}`, 'waitlist');
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address'
        });
      }
      
      // Create a timestamp in CET timezone with standardized format
      const now = new Date();
      const timestamp = now.toLocaleString('en-GB', { 
        timeZone: 'Europe/Berlin', // CET timezone
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      
      // Get IP address from request
      const ipAddress = req.headers['x-forwarded-for'] || 
                        req.connection.remoteAddress || 
                        'unknown';
      
      log(`Processing waitlist with email: ${email}, timestamp: ${timestamp}, IP: ${ipAddress}`, 'waitlist');
      
      // Initialize success flag
      let success = false;
      
      try {
        // First try Google Sheets integration
        success = await addToWaitlist({
          email,
          timestamp,
          ipAddress: typeof ipAddress === 'string' ? ipAddress : ipAddress![0]
        });
      } catch (sheetError: any) {
        log(`Google Sheets error: ${sheetError?.message || 'Unknown error'}`, 'waitlist');
        // We'll use fallback approach below
      }
      
      // If Google Sheets failed, use local fallback storage
      if (!success) {
        try {
          // Ensure analytics directory exists
          const fs = require('fs');
          const path = require('path');
          
          const analyticsDir = path.join(__dirname, '../analytics');
          if (!fs.existsSync(analyticsDir)) {
            fs.mkdirSync(analyticsDir, { recursive: true });
          }
          
          // Path to local waitlist log file
          const waitlistLogPath = path.join(analyticsDir, 'waitlist_signups.json');
          
          // Create the file if it doesn't exist
          if (!fs.existsSync(waitlistLogPath)) {
            fs.writeFileSync(waitlistLogPath, JSON.stringify([], null, 2));
          }
          
          // Read current data
          const waitlistData = JSON.parse(fs.readFileSync(waitlistLogPath, 'utf8'));
          
          // Add new entry
          waitlistData.push({
            email,
            timestamp,
            ipAddress: typeof ipAddress === 'string' ? ipAddress : ipAddress![0]
          });
          
          // Write updated data
          fs.writeFileSync(waitlistLogPath, JSON.stringify(waitlistData, null, 2));
          
          log(`Added to local waitlist log: ${email}`, 'waitlist');
          success = true;
        } catch (fallbackError: any) {
          log(`Fallback logging error: ${fallbackError?.message || 'Unknown error'}`, 'waitlist');
        }
      }
      
      if (success) {
        log(`Successfully added to waitlist: ${email}`, 'waitlist');
        return res.status(200).json({
          success: true,
          message: 'You have been added to our waitlist!'
        });
      } else {
        log(`Failed to add to waitlist: ${email}`, 'waitlist');
        return res.status(500).json({
          success: false,
          message: 'Failed to add you to our waitlist. Please try again later.'
        });
      }
      
    } catch (error: any) {
      log(`Waitlist error: ${error.message}`, 'waitlist');
      console.error('Waitlist full error:', error);
      return res.status(500).json({
        success: false,
        message: 'An error occurred. Please try again later.'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}