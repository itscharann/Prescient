import { sha256 } from "@cosmjs/crypto";
import { log } from "../vite";

/**
 * Calculate SHA-256 hash of a data buffer
 * 
 * @param data Buffer containing data to hash
 * @returns Hex string representation of the hash
 */
export function calculateHash(data: Buffer): string {
  try {
    // Create a hash of the data
    const hash = sha256(data);
    
    // Convert to hex string
    const hashHex = Buffer.from(hash).toString('hex');
    
    return hashHex;
  } catch (error) {
    log(`Failed to calculate hash: ${error}`, 'crypto');
    throw new Error(`Hash calculation failed: ${error}`);
  }
}

/**
 * Verify if provided data matches a given hash
 * 
 * @param data Data buffer to verify
 * @param expectedHash Expected hash in hex format
 * @returns True if the data matches the hash, false otherwise
 */
export function verifyHash(data: Buffer, expectedHash: string): boolean {
  try {
    const actualHash = calculateHash(data);
    return actualHash === expectedHash;
  } catch (error) {
    log(`Failed to verify hash: ${error}`, 'crypto');
    return false;
  }
}