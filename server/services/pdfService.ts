import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import pdfParse from 'pdf-parse';
import { log } from '../vite';

/**
 * Detect language and script direction based on text content
 * 
 * @param text Text content to analyze
 * @returns Object with detected language and text direction
 */
export function detectLanguageAndDirection(text: string): { language: string; direction: 'ltr' | 'rtl' | 'auto' } {
  // Default values
  let language = 'unknown';
  let direction: 'ltr' | 'rtl' | 'auto' = 'ltr';
  
  if (!text || text.length < 10) {
    return { language, direction };
  }
  
  // Sample the text to analyze script characteristics
  // Take first 500 non-whitespace characters for analysis
  const sample = text.replace(/\s+/g, ' ').trim().slice(0, 500);
  
  // RTL language detection (Arabic, Hebrew, Persian, etc.)
  const rtlScriptRegex = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0870-\u089F\u0750-\u077F\u08A0-\u08FF]/;
  const hasRTLCharacters = rtlScriptRegex.test(sample);
  
  // Various script detection
  const scriptRanges = {
    // Cyrillic (Russian, Ukrainian, etc.)
    cyrillic: /[\u0400-\u04FF\u0500-\u052F]/,
    // Chinese, Japanese, Korean
    cjk: /[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\u3100-\u312F\u3130-\u318F\u31A0-\u31BF\u31F0-\u31FF\u3200-\u32FF\u3300-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/,
    // Devanagari (Hindi, Sanskrit, etc.)
    devanagari: /[\u0900-\u097F]/,
    // Thai
    thai: /[\u0E00-\u0E7F]/,
    // Greek
    greek: /[\u0370-\u03FF\u1F00-\u1FFF]/,
    // Arabic
    arabic: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/,
    // Hebrew
    hebrew: /[\u0590-\u05FF]/,
  };
  
  // Detect script by checking which range has the most matches
  const scriptCounts: Record<string, number> = {};
  
  for (const [script, regex] of Object.entries(scriptRanges)) {
    const matches = sample.match(new RegExp(regex, 'g'));
    scriptCounts[script] = matches ? matches.length : 0;
  }
  
  // Find the script with the highest count
  let dominantScript = 'latin'; // Default
  let maxCount = 0;
  
  for (const [script, count] of Object.entries(scriptCounts)) {
    if (count > maxCount) {
      maxCount = count;
      dominantScript = script;
    }
  }
  
  // Map script to language (simplistic approach)
  const scriptToLanguage: Record<string, string> = {
    cyrillic: 'russian', // Simplified - could be other Cyrillic languages
    cjk: 'chinese',      // Simplified - could be Japanese or Korean
    devanagari: 'hindi', // Simplified
    thai: 'thai',
    greek: 'greek',
    arabic: 'arabic',
    hebrew: 'hebrew',
    latin: 'english'     // Default for Latin script
  };
  
  // Check for Chinese, Japanese, Korean which need special handling (no spaces)
  if (dominantScript === 'cjk') {
    // More detailed CJK detection could be implemented here
    const japaneseSpecificChars = /[\u3040-\u309F\u30A0-\u30FF]/; // Hiragana and Katakana
    const koreanSpecificChars = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/; // Hangul
    
    if (japaneseSpecificChars.test(sample)) {
      language = 'japanese';
    } else if (koreanSpecificChars.test(sample)) {
      language = 'korean';
    } else {
      language = 'chinese'; // Default for CJK if not specifically Japanese or Korean
    }
  } else {
    language = scriptToLanguage[dominantScript] || 'unknown';
  }
  
  // Set direction based on script
  if (hasRTLCharacters || dominantScript === 'arabic' || dominantScript === 'hebrew') {
    direction = 'rtl';
  } else {
    direction = 'ltr';
  }
  
  return { language, direction };
}

const mkdirAsync = promisify(fs.mkdir);
const writeFileAsync = promisify(fs.writeFile);

interface ExtractedPdfContent {
  text: string;
  metadata: {
    title?: string;
    author?: string;
    creationDate?: string;
    pageCount?: number;
    language?: string;
    direction?: 'ltr' | 'rtl' | 'auto';
  };
}

/**
 * Extracts text content from a PDF buffer using pdf-parse library
 */
export async function extractTextFromPdf(buffer: Buffer): Promise<ExtractedPdfContent> {
  try {
    // Custom rendering function to improve text extraction
    const options = {
      // This function helps extract text more accurately
      pagerender: function(pageData: any) {
        // Get raw text content from PDF
        const renderOptions = {
          normalizeWhitespace: false,
          disableCombineTextItems: false
        };
        return pageData.getTextContent(renderOptions)
          .then(function(textContent: any) {
            let lastY, text = '';
            for (let item of textContent.items) {
              if (lastY == item.transform[5] || !lastY) {
                text += item.str;
              } else {
                text += '\n' + item.str;
              }
              lastY = item.transform[5];
            }
            return text;
          });
      }
    };

    // Use pdf-parse to extract actual text from PDF
    const pdfData = await pdfParse(buffer);
    
    log(`Successfully extracted ${pdfData.text.length} characters from PDF`, 'pdf-service');
    
    // Detect the language and direction of the text
    const { language, direction } = detectLanguageAndDirection(pdfData.text);
    log(`Detected language: ${language}, direction: ${direction}`, 'pdf-service');
    
    // Create metadata from the PDF info
    const metadata = {
      title: pdfData.info?.Title || "Health Report",
      author: pdfData.info?.Author || "Unknown",
      creationDate: pdfData.info?.CreationDate || new Date().toISOString(),
      pageCount: pdfData.numpages || 1,
      language,
      direction
    };
    
    return {
      text: pdfData.text,
      metadata
    };
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    
    // If PDF parsing fails, try a fallback method to handle corrupted PDFs
    log(`PDF parsing failed, attempting to extract using buffer pattern matching`, 'pdf-service');
    
    // Extract any visible text using more inclusive patterns for various languages
    // Use UTF-8 encoding with a Buffer slice to handle different character sets
    const bufferText = buffer.toString('utf-8', 0, Math.min(buffer.length, 10000));
    
    // Match any continuous sequence of characters (including Unicode) that aren't whitespace or common punctuation
    // This allows us to capture text from various languages including those with special characters
    const textMatches = bufferText.match(/[\w\u0080-\uFFFF]+/g) || [];
    
    // Additional Unicode blocks for different scripts
    const arabicMatch = bufferText.match(/[\u0600-\u06FF]+/g) || [];
    const cyrillicMatch = bufferText.match(/[\u0400-\u04FF]+/g) || [];
    const cjkMatch = bufferText.match(/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF\uAC00-\uD7AF]+/g) || [];
    const devanagariMatch = bufferText.match(/[\u0900-\u097F]+/g) || [];
    
    // Combine all matches
    const allMatches = [...textMatches, ...arabicMatch, ...cyrillicMatch, ...cjkMatch, ...devanagariMatch];
    const extractedText = allMatches.join(' ').trim();
    
    // Detect language and text direction
    const { language, direction } = detectLanguageAndDirection(extractedText);
    log(`Fallback method detected language: ${language}, direction: ${direction}`, 'pdf-service');
    
    if (extractedText.length > 100) {
      return {
        text: extractedText,
        metadata: {
          title: "Partially Recovered Document",
          pageCount: 1,
          language,
          direction
        }
      };
    }
    
    throw new Error("Failed to extract text from PDF - file may be corrupted or password protected");
  }
}

/**
 * Save an uploaded file to disk
 */
export async function saveUploadedFile(buffer: Buffer, filename: string): Promise<string> {
  try {
    const uploadDir = path.join(process.cwd(), 'uploads');
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      await mkdirAsync(uploadDir, { recursive: true });
    }
    
    // Generate a unique filename to avoid collisions
    const uniqueFilename = `${Date.now()}-${filename}`;
    const filepath = path.join(uploadDir, uniqueFilename);
    
    // Write the file
    await writeFileAsync(filepath, buffer);
    
    return filepath;
  } catch (error) {
    console.error("Error saving uploaded file:", error);
    throw new Error("Failed to save uploaded file");
  }
}