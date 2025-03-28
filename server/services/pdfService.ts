import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf';
import { createWorker } from 'tesseract.js';
import * as docx from 'docx';
import * as xlsx from 'xlsx';

// Configure PDF.js worker
const pdfjsWorker = require('pdfjs-dist/legacy/build/pdf.worker.entry');
pdfjs.GlobalWorkerOptions.workerSrc = pdfjsWorker;
import { log } from "../vite";

const mkdirAsync = promisify(fs.mkdir);
const writeFileAsync = promisify(fs.writeFile);

interface ExtractedFileContent {
  text: string;
  metadata?: {
    type?: string;
    title?: string;
    author?: string;
    creationDate?: string;
    pageCount?: number;
  };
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

async function extractFromPdf(buffer: Buffer): Promise<ExtractedFileContent> {
  try {
    const data = new Uint8Array(buffer);
    const loadingTask = await pdfjs.getDocument({ data }).promise;
    const pdf = loadingTask;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join('');
    }
    return { text, metadata: { type: 'pdf', pageCount: pdf.numPages } };
  } catch (error: any) {
    log(`Error extracting text from PDF: ${error.message}`, 'file-analysis');
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}


async function extractFromImage(buffer: Buffer): Promise<ExtractedFileContent> {
  try {
    const worker = createWorker({
      logger: progress => {
        console.log(`Tesseract progress: ${progress}`);
      }
    });
    await worker.load();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    const { data: { text } } = await worker.recognize(buffer);
    await worker.terminate();
    return { text, metadata: { type: 'image' } };
  } catch (error: any) {
    log(`Error extracting text from image: ${error.message}`, 'file-analysis');
    throw new Error(`Failed to extract text from image: ${error.message}`);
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