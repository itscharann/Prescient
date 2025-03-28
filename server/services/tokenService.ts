
import { SigningCosmWasmClient } from "@sei-js/core";
import { calculateHash } from "./cryptoService";
import { log } from "../vite";

const SEI_RPC = "https://sei-testnet-rpc.polkachu.com";
const SEI_CONTRACT = "sei1..."; // Replace with your deployed contract address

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
  };
}

export async function tokenizeHealthData(
  data: Buffer,
  userId: string,
  metadata: { dataType: string; description: string }
): Promise<HealthDataToken> {
  try {
    const dataHash = calculateHash(data);
    const client = await SigningCosmWasmClient.connectWithSigner(SEI_RPC);
    
    const tokenData = {
      data_hash: dataHash,
      owner: userId,
      access_control: {
        read_access: [userId],
        write_access: [userId]
      },
      metadata: {
        data_type: metadata.dataType,
        timestamp: Date.now(),
        description: metadata.description
      }
    };

    const result = await client.execute(SEI_CONTRACT, {
      mint_health_token: tokenData
    });

    return {
      tokenId: result.transactionHash,
      dataHash,
      owner: userId,
      accessControl: {
        readAccess: [userId],
        writeAccess: [userId]
      },
      metadata: {
        dataType: metadata.dataType,
        timestamp: Date.now(),
        description: metadata.description
      }
    };
  } catch (error) {
    log(`Failed to tokenize health data: ${error}`, 'blockchain');
    throw error;
  }
}

export async function grantDataAccess(
  tokenId: string, 
  granteeId: string,
  accessType: 'read' | 'write'
): Promise<boolean> {
  try {
    const client = await SigningCosmWasmClient.connectWithSigner(SEI_RPC);
    
    await client.execute(SEI_CONTRACT, {
      grant_access: {
        token_id: tokenId,
        grantee: granteeId,
        access_type: accessType
      }
    });

    return true;
  } catch (error) {
    log(`Failed to grant access: ${error}`, 'blockchain');
    return false;
  }
}
