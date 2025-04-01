import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { log } from '../vite';

// Promisify fs functions
const writeFileAsync = promisify(fs.writeFile);
const mkdirAsync = promisify(fs.mkdir);
const appendFileAsync = promisify(fs.appendFile);

// Analytics directory
const ANALYTICS_DIR = path.join(process.cwd(), 'analytics');
const VISITORS_LOG = path.join(ANALYTICS_DIR, 'visitors.json');
const UPLOADS_LOG = path.join(ANALYTICS_DIR, 'uploads.json');
const ANALYSIS_LOG = path.join(ANALYTICS_DIR, 'analysis_results.json');

// Make sure analytics directory exists
async function ensureAnalyticsDir() {
  try {
    if (!fs.existsSync(ANALYTICS_DIR)) {
      await mkdirAsync(ANALYTICS_DIR, { recursive: true });
      log(`Created analytics directory at ${ANALYTICS_DIR}`, 'analytics');
    }
  } catch (error) {
    console.error('Failed to create analytics directory:', error);
  }
}

// Initialize log files if they don't exist
async function initLogFiles() {
  await ensureAnalyticsDir();
  
  const files = [
    { path: VISITORS_LOG, defaultContent: '[]' },
    { path: UPLOADS_LOG, defaultContent: '[]' },
    { path: ANALYSIS_LOG, defaultContent: '[]' }
  ];
  
  for (const file of files) {
    if (!fs.existsSync(file.path)) {
      await writeFileAsync(file.path, file.defaultContent);
      log(`Created log file: ${file.path}`, 'analytics');
    }
  }
}

// Initialize on module load
initLogFiles().catch(console.error);

// Interface for visitor data
interface VisitorData {
  timestamp: string;
  ip: string;
  userAgent: string;
  requestPath: string;
  referer?: string;
  language?: string;
  screenResolution?: string;
  deviceType?: string;
  geoLocation?: {
    country?: string;
    region?: string;
    city?: string;
    timezone?: string;
  };
}

// Interface for upload tracking
interface UploadData {
  timestamp: string;
  ip: string;
  filename: string;
  fileType: string;
  fileSize: number;
  language?: string;
  direction?: string;
  userAgent?: string;
  deviceInfo?: string;
  sessionId?: string;
}

// Interface for analysis results
interface AnalysisResultData {
  timestamp: string;
  uploadId: string;
  filename: string;
  success: boolean;
  tokenId?: string;
  resultSummary?: {
    critical: number;
    abnormal: number;
    normal: number;
  };
  errorReason?: string;
  processingTimeMs?: number;
}

/**
 * Log visitor data from request
 */
export async function logVisitor(req: any): Promise<void> {
  try {
    await ensureAnalyticsDir();
    
    // Extract visitor data from request
    const ip = req.headers['x-forwarded-for'] || 
               req.headers['x-real-ip'] || 
               req.connection.remoteAddress || 
               'unknown';
    
    const userAgent = req.headers['user-agent'] || 'unknown';
    const requestPath = req.originalUrl || req.url || '/';
    const referer = req.headers['referer'] || undefined;
    const acceptLanguage = req.headers['accept-language'] || undefined;
    
    // Create visitor data object
    const visitorData: VisitorData = {
      timestamp: new Date().toISOString(),
      ip,
      userAgent,
      requestPath,
      referer,
      language: acceptLanguage
    };
    
    // Determine device type from user agent string
    if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
      visitorData.deviceType = 'mobile';
    } else if (userAgent.includes('iPad') || userAgent.includes('Tablet')) {
      visitorData.deviceType = 'tablet';
    } else {
      visitorData.deviceType = 'desktop';
    }
    
    // Get existing visitors log
    let visitors: VisitorData[] = [];
    if (fs.existsSync(VISITORS_LOG)) {
      const data = fs.readFileSync(VISITORS_LOG, 'utf8');
      try {
        visitors = JSON.parse(data);
      } catch (e) {
        visitors = [];
      }
    }
    
    // Add new visitor data
    visitors.push(visitorData);
    
    // Limit the size to prevent the file from growing too large
    if (visitors.length > 10000) {
      visitors = visitors.slice(-10000);
    }
    
    // Write updated visitors log
    await writeFileAsync(VISITORS_LOG, JSON.stringify(visitors, null, 2));
    
    log(`Logged visitor: ${ip}`, 'analytics');
  } catch (error) {
    console.error('Failed to log visitor data:', error);
  }
}

/**
 * Log file upload information
 */
export async function logFileUpload(req: any, filename: string, fileType: string, fileSize: number, language?: string, direction?: string): Promise<string> {
  try {
    await ensureAnalyticsDir();
    
    const uploadId = Date.now().toString();
    
    // Extract visitor data from request
    const ip = req.headers['x-forwarded-for'] || 
               req.headers['x-real-ip'] || 
               req.connection.remoteAddress || 
               'unknown';
    
    const userAgent = req.headers['user-agent'] || 'unknown';
    
    // Create upload data object
    const uploadData: UploadData = {
      timestamp: new Date().toISOString(),
      ip,
      filename,
      fileType,
      fileSize,
      language: language || 'unknown',
      direction: direction || 'ltr',
      userAgent,
      deviceInfo: getUserDeviceInfo(userAgent),
      sessionId: uploadId
    };
    
    // Get existing uploads log
    let uploads: UploadData[] = [];
    if (fs.existsSync(UPLOADS_LOG)) {
      const data = fs.readFileSync(UPLOADS_LOG, 'utf8');
      try {
        uploads = JSON.parse(data);
      } catch (e) {
        uploads = [];
      }
    }
    
    // Add new upload data
    uploads.push(uploadData);
    
    // Limit the size to prevent the file from growing too large
    if (uploads.length > 5000) {
      uploads = uploads.slice(-5000);
    }
    
    // Write updated uploads log
    await writeFileAsync(UPLOADS_LOG, JSON.stringify(uploads, null, 2));
    
    log(`Logged file upload: ${filename}`, 'analytics');
    return uploadId;
  } catch (error) {
    console.error('Failed to log file upload:', error);
    return Date.now().toString();
  }
}

/**
 * Log analysis result information
 */
export async function logAnalysisResult(
  uploadId: string, 
  filename: string, 
  success: boolean, 
  resultSummary?: any, 
  tokenId?: string, 
  errorReason?: string,
  processingTimeMs?: number
): Promise<void> {
  try {
    await ensureAnalyticsDir();
    
    // Create analysis result data object
    const resultData: AnalysisResultData = {
      timestamp: new Date().toISOString(),
      uploadId,
      filename,
      success,
      tokenId,
      resultSummary: resultSummary ? {
        critical: resultSummary.critical || 0,
        abnormal: resultSummary.abnormal || 0,
        normal: resultSummary.normal || 0
      } : undefined,
      errorReason,
      processingTimeMs
    };
    
    // Get existing analysis results log
    let results: AnalysisResultData[] = [];
    if (fs.existsSync(ANALYSIS_LOG)) {
      const data = fs.readFileSync(ANALYSIS_LOG, 'utf8');
      try {
        results = JSON.parse(data);
      } catch (e) {
        results = [];
      }
    }
    
    // Add new result data
    results.push(resultData);
    
    // Limit the size to prevent the file from growing too large
    if (results.length > 5000) {
      results = results.slice(-5000);
    }
    
    // Write updated analysis results log
    await writeFileAsync(ANALYSIS_LOG, JSON.stringify(results, null, 2));
    
    log(`Logged analysis result for: ${filename}, success: ${success}`, 'analytics');
  } catch (error) {
    console.error('Failed to log analysis result:', error);
  }
}

/**
 * Get device info from user agent string
 */
function getUserDeviceInfo(userAgent: string): string {
  if (!userAgent) return 'unknown';
  
  let deviceInfo = 'unknown';
  
  // Operating system detection
  if (userAgent.includes('Windows')) {
    deviceInfo = 'Windows';
    if (userAgent.includes('Windows NT 10.0')) deviceInfo += ' 10';
    else if (userAgent.includes('Windows NT 6.3')) deviceInfo += ' 8.1';
    else if (userAgent.includes('Windows NT 6.2')) deviceInfo += ' 8';
    else if (userAgent.includes('Windows NT 6.1')) deviceInfo += ' 7';
  } else if (userAgent.includes('Macintosh') || userAgent.includes('Mac OS X')) {
    deviceInfo = 'macOS';
  } else if (userAgent.includes('Linux')) {
    deviceInfo = 'Linux';
  } else if (userAgent.includes('iPhone')) {
    deviceInfo = 'iPhone';
  } else if (userAgent.includes('iPad')) {
    deviceInfo = 'iPad';
  } else if (userAgent.includes('Android')) {
    deviceInfo = 'Android';
    
    // Try to extract Android version
    const match = /Android\s([0-9\.]+)/.exec(userAgent);
    if (match) {
      deviceInfo += ` ${match[1]}`;
    }
    
    // Try to extract device model
    const modelMatch = /;\s([^;)]+)\sBuild\//.exec(userAgent);
    if (modelMatch) {
      deviceInfo += ` - ${modelMatch[1]}`;
    }
  }
  
  // Browser detection
  if (userAgent.includes('Firefox/')) {
    deviceInfo += ' - Firefox';
  } else if (userAgent.includes('Edg/') || userAgent.includes('Edge/')) {
    deviceInfo += ' - Edge';
  } else if (userAgent.includes('Chrome/') && !userAgent.includes('Chromium/')) {
    deviceInfo += ' - Chrome';
  } else if (userAgent.includes('Safari/') && !userAgent.includes('Chrome/')) {
    deviceInfo += ' - Safari';
  } else if (userAgent.includes('MSIE') || userAgent.includes('Trident/')) {
    deviceInfo += ' - Internet Explorer';
  }
  
  return deviceInfo;
}

/**
 * Create a CSV export of the analysis results
 */
export async function exportAnalysisResultsToCSV(): Promise<string> {
  try {
    await ensureAnalyticsDir();
    
    // Get existing analysis results log
    let results: AnalysisResultData[] = [];
    if (fs.existsSync(ANALYSIS_LOG)) {
      const data = fs.readFileSync(ANALYSIS_LOG, 'utf8');
      try {
        results = JSON.parse(data);
      } catch (e) {
        results = [];
      }
    }
    
    // Generate CSV headers
    const headers = [
      'Timestamp',
      'Upload ID',
      'Filename',
      'Success',
      'Token ID',
      'Critical Markers',
      'Abnormal Markers',
      'Normal Markers',
      'Error Reason',
      'Processing Time (ms)'
    ].join(',');
    
    // Generate CSV rows
    const rows = results.map(result => {
      return [
        result.timestamp,
        result.uploadId,
        `"${result.filename.replace(/"/g, '""')}"`, // Escape any quotes in filename
        result.success,
        result.tokenId || '',
        result.resultSummary?.critical || '',
        result.resultSummary?.abnormal || '',
        result.resultSummary?.normal || '',
        result.errorReason ? `"${result.errorReason.replace(/"/g, '""')}"` : '', // Escape any quotes in error reason
        result.processingTimeMs || ''
      ].join(',');
    });
    
    // Combine headers and rows
    const csv = [headers, ...rows].join('\n');
    
    // Write CSV file
    const csvFilePath = path.join(ANALYTICS_DIR, `analysis_results_${Date.now()}.csv`);
    await writeFileAsync(csvFilePath, csv);
    
    log(`Exported analysis results to CSV: ${csvFilePath}`, 'analytics');
    return csvFilePath;
  } catch (error) {
    console.error('Failed to export analysis results to CSV:', error);
    throw error;
  }
}

/**
 * Create a CSV export of the file uploads
 */
export async function exportFileUploadsToCSV(): Promise<string> {
  try {
    await ensureAnalyticsDir();
    
    // Get existing uploads log
    let uploads: UploadData[] = [];
    if (fs.existsSync(UPLOADS_LOG)) {
      const data = fs.readFileSync(UPLOADS_LOG, 'utf8');
      try {
        uploads = JSON.parse(data);
      } catch (e) {
        uploads = [];
      }
    }
    
    // Generate CSV headers
    const headers = [
      'Timestamp',
      'IP Address',
      'Filename',
      'File Type',
      'File Size (bytes)',
      'Language',
      'Direction',
      'Device Info',
      'Session ID'
    ].join(',');
    
    // Generate CSV rows
    const rows = uploads.map(upload => {
      return [
        upload.timestamp,
        upload.ip,
        `"${upload.filename.replace(/"/g, '""')}"`, // Escape any quotes in filename
        upload.fileType,
        upload.fileSize,
        upload.language || 'unknown',
        upload.direction || 'ltr',
        `"${(upload.deviceInfo || 'unknown').replace(/"/g, '""')}"`, // Escape any quotes in device info
        upload.sessionId || ''
      ].join(',');
    });
    
    // Combine headers and rows
    const csv = [headers, ...rows].join('\n');
    
    // Write CSV file
    const csvFilePath = path.join(ANALYTICS_DIR, `file_uploads_${Date.now()}.csv`);
    await writeFileAsync(csvFilePath, csv);
    
    log(`Exported file uploads to CSV: ${csvFilePath}`, 'analytics');
    return csvFilePath;
  } catch (error) {
    console.error('Failed to export file uploads to CSV:', error);
    throw error;
  }
}

/**
 * Get analytics summary
 */
export async function getAnalyticsSummary(): Promise<any> {
  try {
    // Get existing data
    let visitors: VisitorData[] = [];
    let uploads: UploadData[] = [];
    let results: AnalysisResultData[] = [];
    
    if (fs.existsSync(VISITORS_LOG)) {
      try {
        visitors = JSON.parse(fs.readFileSync(VISITORS_LOG, 'utf8'));
      } catch (e) {}
    }
    
    if (fs.existsSync(UPLOADS_LOG)) {
      try {
        uploads = JSON.parse(fs.readFileSync(UPLOADS_LOG, 'utf8'));
      } catch (e) {}
    }
    
    if (fs.existsSync(ANALYSIS_LOG)) {
      try {
        results = JSON.parse(fs.readFileSync(ANALYSIS_LOG, 'utf8'));
      } catch (e) {}
    }
    
    // Calculate summary statistics
    const totalVisitors = visitors.length;
    const totalUploads = uploads.length;
    const totalAnalyses = results.length;
    
    const successfulAnalyses = results.filter(result => result.success).length;
    const failedAnalyses = results.filter(result => !result.success).length;
    
    const successRate = totalAnalyses > 0 ? (successfulAnalyses / totalAnalyses) * 100 : 0;
    
    // Group uploads by file type
    const fileTypes: Record<string, number> = {};
    uploads.forEach(upload => {
      const fileType = upload.fileType || 'unknown';
      fileTypes[fileType] = (fileTypes[fileType] || 0) + 1;
    });
    
    // Group uploads by language
    const languages: Record<string, number> = {};
    uploads.forEach(upload => {
      const language = upload.language || 'unknown';
      languages[language] = (languages[language] || 0) + 1;
    });
    
    // Group by device types
    const deviceTypes: Record<string, number> = {};
    uploads.forEach(upload => {
      let deviceType = 'unknown';
      if (upload.deviceInfo?.includes('iPhone') || upload.deviceInfo?.includes('Android')) {
        deviceType = 'mobile';
      } else if (upload.deviceInfo?.includes('iPad')) {
        deviceType = 'tablet';
      } else if (upload.deviceInfo?.includes('Windows') || upload.deviceInfo?.includes('macOS') || upload.deviceInfo?.includes('Linux')) {
        deviceType = 'desktop';
      }
      deviceTypes[deviceType] = (deviceTypes[deviceType] || 0) + 1;
    });
    
    // Group failure reasons
    const failureReasons: Record<string, number> = {};
    results.filter(result => !result.success).forEach(result => {
      const reason = result.errorReason || 'Unknown error';
      failureReasons[reason] = (failureReasons[reason] || 0) + 1;
    });
    
    // Return summary object
    return {
      totalVisitors,
      totalUploads,
      totalAnalyses,
      successfulAnalyses,
      failedAnalyses,
      successRate: successRate.toFixed(2) + '%',
      fileTypes,
      languages,
      deviceTypes,
      failureReasons
    };
  } catch (error) {
    console.error('Failed to get analytics summary:', error);
    return {
      error: 'Failed to generate analytics summary'
    };
  }
}