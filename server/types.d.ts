// Type definitions to support Express + Multer

// Augment the Express Request interface
declare namespace Express {
  export interface Request {
    file?: Multer.File;
    files?: { [fieldname: string]: Multer.File[] } | Multer.File[];
  }
  
  export namespace Multer {
    export interface File {
      fieldname: string;
      originalname: string;
      encoding: string;
      mimetype: string;
      size: number;
      destination: string;
      filename: string;
      path: string;
      buffer: Buffer;
    }
  }
}