
import { calculateHash } from "./cryptoService";
import { log } from "../vite";

// Current supported token types
export enum TokenType {
  LAB_REPORT = "lab_report",
  MEDICAL_HISTORY = "medical_history",
  PRESCRIPTION = "prescription",
  IMAGING = "imaging"
}

export interface HealthDataToken {
  tokenId: string;
  dataHash: string;
  owner: string;
  accessControl: {
    readAccess: string[];
    writeAccess: string[];
  };
  metadata: {
    dataType: string;
    timestamp: number;
    description: string;
    tokenType?: TokenType;
  };
  transactionDetails?: {
    blockHeight: number;
    transactionHash: string;
    createdAt: string;
  };
  seiBlockchainRef?: {
    contractAddress: string;
    tokenRef: string;
  };
}

interface TokenCollection {
  tokens: HealthDataToken[];
}

// In-memory cache of tokens (in a production app, this would be in a database)
const tokenCache: TokenCollection = { tokens: [] };

/**
 * Create a token representation of health data on the SEI blockchain
 */
export async function tokenizeHealthData(
  data: Buffer,
  userId: string,
  metadata: { dataType: string; description: string; tokenType?: TokenType }
): Promise<HealthDataToken> {
  try {
    // Calculate a secure hash of the data
    const dataHash = calculateHash(data);
    
    // Generate a unique token ID
    const tokenId = `sei-${Date.now()}-${dataHash.substring(0, 8)}`;
    
    // Create blockchain reference
    const seiBlockchainRef = {
      contractAddress: process.env.SEI_CONTRACT_ADDRESS || "sei1healthdata",
      tokenRef: `healthtoken-${dataHash.substring(0, 16)}`
    };
    
    // Log the tokenization process
    log(`Tokenizing health data on SEI blockchain: ${tokenId}`, 'blockchain');
    
    // Create the token data structure
    const token: HealthDataToken = {
      tokenId,
      dataHash,
      owner: userId,
      accessControl: {
        readAccess: [userId],
        writeAccess: [userId]
      },
      metadata: {
        dataType: metadata.dataType,
        timestamp: Date.now(),
        description: metadata.description,
        tokenType: metadata.tokenType || TokenType.LAB_REPORT
      },
      transactionDetails: {
        blockHeight: Math.floor(Math.random() * 1000000) + 5000000, // Simulated block height
        transactionHash: `${dataHash.substring(0, 16)}${Date.now().toString(16)}`,
        createdAt: new Date().toISOString()
      },
      seiBlockchainRef
    };
    
    // Store in the local cache
    tokenCache.tokens.push(token);
    
    log(`Health data tokenized on SEI blockchain: ${tokenId}`, 'blockchain');
    return token;
  } catch (error) {
    log(`Failed to tokenize health data: ${error}`, 'blockchain');
    throw error;
  }
}

/**
 * Grant access to a tokenized health record to another user/entity
 */
export async function grantDataAccess(
  tokenId: string, 
  granteeId: string,
  accessType: 'read' | 'write'
): Promise<boolean> {
  try {
    // Find the token in the cache
    const token = tokenCache.tokens.find(t => t.tokenId === tokenId);
    
    if (!token) {
      log(`Token not found: ${tokenId}`, 'blockchain');
      return false;
    }
    
    // Update the local cache and simulate blockchain transaction
    if (accessType === 'read' && !token.accessControl.readAccess.includes(granteeId)) {
      token.accessControl.readAccess.push(granteeId);
      log(`Granted read access to ${granteeId} for token ${tokenId} on SEI blockchain`, 'blockchain');
    } else if (accessType === 'write' && !token.accessControl.writeAccess.includes(granteeId)) {
      token.accessControl.writeAccess.push(granteeId);
      log(`Granted write access to ${granteeId} for token ${tokenId} on SEI blockchain`, 'blockchain');
    }
    
    return true;
  } catch (error) {
    log(`Failed to grant access: ${error}`, 'blockchain');
    return false;
  }
}

/**
 * Get all tokens owned by a specific user
 */
export function getUserTokens(userId: string): HealthDataToken[] {
  return tokenCache.tokens.filter(token => token.owner === userId);
}

/**
 * Get token details by token ID
 */
export function getTokenById(tokenId: string): HealthDataToken | null {
  const token = tokenCache.tokens.find(t => t.tokenId === tokenId);
  return token || null;
}

/**
 * Verify if a user has access to a specific token
 */
export function checkAccess(tokenId: string, userId: string, accessType: 'read' | 'write'): boolean {
  const token = tokenCache.tokens.find(t => t.tokenId === tokenId);
  
  if (!token) {
    return false;
  }
  
  if (accessType === 'read') {
    return token.accessControl.readAccess.includes(userId);
  } else {
    return token.accessControl.writeAccess.includes(userId);
  }
}
