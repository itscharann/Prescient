import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import pdfParse from 'pdf-parse';
import { log } from '../vite';

const mkdirAsync = promisify(fs.mkdir);
const writeFileAsync = promisify(fs.writeFile);

interface ExtractedPdfContent {
  text: string;
  metadata: {
    title?: string;
    author?: string;
    creationDate?: string;
    pageCount?: number;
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
    
    // Create metadata from the PDF info
    const metadata = {
      title: pdfData.info?.Title || "Health Report",
      author: pdfData.info?.Author || "Unknown",
      creationDate: pdfData.info?.CreationDate || new Date().toISOString(),
      pageCount: pdfData.numpages || 1
    };
    
    return {
      text: pdfData.text,
      metadata
    };
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    
    // If PDF parsing fails, try a fallback method to handle corrupted PDFs
    log(`PDF parsing failed, attempting to extract using buffer pattern matching`, 'pdf-service');
    
    // Extract any visible text using regex patterns typical in PDFs
    const bufferText = buffer.toString('utf-8', 0, Math.min(buffer.length, 10000));
    const textMatches = bufferText.match(/[\w\s,\.:\-\+\/\(\)\[\]]+/g) || [];
    const extractedText = textMatches.join(' ').trim();
    
    if (extractedText.length > 100) {
      return {
        text: extractedText,
        metadata: {
          title: "Partially Recovered Document",
          pageCount: 1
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