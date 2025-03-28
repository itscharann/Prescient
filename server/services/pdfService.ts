import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import * as pdfjs from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';
import * as docx from 'docx';
import * as xlsx from 'xlsx';
import { log } from "../vite";

const writeFileAsync = promisify(fs.writeFile);

// Configure PDF.js worker
if (typeof window === 'undefined') {
  const pdfjsWorker = require('pdfjs-dist/build/pdf.worker.js');
  pdfjs.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

interface ExtractedFileContent {
  text: string;
  metadata: {
    type: string;
    pageCount?: number;
  };
}

async function extractFromPdf(buffer: Buffer): Promise<ExtractedFileContent> {
  try {
    const data = new Uint8Array(buffer);
    const loadingTask = await import('pdfjs-dist').then(pdfjs => {
      pdfjs.GlobalWorkerOptions.workerSrc = require('pdfjs-dist/build/pdf.worker.js');
      return pdfjs.getDocument({ data });
    });

    const pdf = await loadingTask.promise;
    let text = '';
    const maxPages = pdf.numPages;

    for (let i = 1; i <= maxPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => item.str)
          .join(' ')
          .replace(/\s+/g, ' '); // Normalize whitespace
        text += pageText + '\n\n'; // Add double newline between pages
      } catch (pageError) {
        log(`Error processing page ${i}: ${pageError.message}`, 'file-analysis');
        continue;
      }
    }

    return {
      text: text.trim(),
      metadata: { 
        type: 'pdf',
        pageCount: maxPages 
      }
    };
  } catch (error: any) {
    log(`PDF extraction error: ${error.message}`, 'file-analysis');
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

async function extractFromImage(buffer: Buffer): Promise<ExtractedFileContent> {
  const worker = await createWorker();
  try {
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    const { data: { text } } = await worker.recognize(buffer);
    return { 
      text, 
      metadata: { type: 'image' } 
    };
  } catch (error: any) {
    log(`Image extraction error: ${error.message}`, 'file-analysis');
    throw new Error(`Image extraction failed: ${error.message}`);
  } finally {
    await worker.terminate();
  }
}

/**
 * Extracts text content from a file buffer
 */
export async function extractTextFromFile(buffer: Buffer, mimetype: string): Promise<ExtractedFileContent> {
  try {
    if (mimetype.includes('pdf')) {
      return await extractFromPdf(buffer);
    } else if (mimetype.includes('image')) {
      return await extractFromImage(buffer);
    } else if (mimetype.includes('officedocument.wordprocessingml')) {
      return await extractFromDocx(buffer);
    } else if (mimetype.includes('spreadsheetml')) {
      return await extractFromExcel(buffer);
    } else if (mimetype.includes('text/')) {
      return {
        text: buffer.toString('utf-8'),
        metadata: { type: 'text' }
      };
    }

    throw new Error(`Unsupported file type: ${mimetype}`);
  } catch (error: any) {
    log(`Error extracting text from file: ${error.message}`, 'file-analysis');
    throw new Error(`Failed to extract text: ${error.message}`);
  }
}

async function extractFromDocx(buffer: Buffer): Promise<ExtractedFileContent> {
  try {
    const doc = new docx.Document(buffer);
    const text = doc.toJSON().content.map((paragraph:any) => paragraph.text).join('\n');
    return { text, metadata: { type: 'docx' } };
  } catch (error: any) {
    log(`Error extracting text from docx: ${error.message}`, 'file-analysis');
    throw new Error(`Failed to extract text from docx: ${error.message}`);
  }
}

async function extractFromExcel(buffer: Buffer): Promise<ExtractedFileContent> {
  try {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    let text = '';
    workbook.SheetNames.forEach(sheetName => {
      const sheet = workbook.Sheets[sheetName];
      const sheetText = xlsx.utils.sheet_to_csv(sheet);
      text += sheetText + '\n';
    });
    return { text, metadata: { type: 'xlsx' } };
  } catch (error: any) {
    log(`Error extracting text from excel: ${error.message}`, 'file-analysis');
    throw new Error(`Failed to extract text from excel: ${error.message}`);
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
      await promisify(fs.mkdir)(uploadDir, { recursive: true });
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