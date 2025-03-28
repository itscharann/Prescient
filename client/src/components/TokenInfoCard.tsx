import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Share2, 
  ClipboardCopy, 
  Eye, 
  Lock,
  AlertCircle
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from '@/hooks/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface TokenInfoCardProps {
  tokenId: string;
}

interface TokenDetails {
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
    tokenType?: string;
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

const TokenInfoCard: React.FC<TokenInfoCardProps> = ({ tokenId }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [granteeId, setGranteeId] = useState('');
  
  const { data, isLoading, error } = useQuery<{ success: boolean, token: TokenDetails }>({
    queryKey: [`/api/tokens/${tokenId}`],
    enabled: !!tokenId,
  });
  
  const grantAccessMutation = useMutation({
    mutationFn: async ({ tokenId, userId, accessType }: { tokenId: string, userId: string, accessType: 'read' | 'write' }) => {
      return await apiRequest(`/api/tokens/${tokenId}/access`, {
        method: 'POST',
        body: JSON.stringify({
          userId,
          accessType
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
    },
    onSuccess: () => {
      toast({
        title: 'Access granted',
        description: `Access has been granted to user ${granteeId}`,
        variant: 'default',
      });
      setGranteeId('');
    },
    onError: (error: any) => {
      toast({
        title: 'Error granting access',
        description: error.message || 'Failed to grant access',
        variant: 'destructive',
      });
    }
  });
  
  const handleGrantAccess = (accessType: 'read' | 'write') => {
    if (!granteeId) {
      toast({
        title: 'Recipient ID required',
        description: 'Please enter a recipient ID',
        variant: 'destructive',
      });
      return;
    }
    
    grantAccessMutation.mutate({
      tokenId,
      userId: granteeId,
      accessType
    });
  };
  
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        toast({
          title: 'Copied to clipboard',
          description: 'Token ID has been copied to clipboard',
          variant: 'default',
        });
      })
      .catch(() => {
        toast({
          title: 'Failed to copy',
          description: 'Could not copy to clipboard',
          variant: 'destructive',
        });
      });
  };
  
  if (isLoading) {
    return (
      <Card className="w-full mb-4 p-4 text-center">
        <CardContent>
          <p className="text-gray-500">Loading token data...</p>
        </CardContent>
      </Card>
    );
  }
  
  if (error || !data || !data.success) {
    return (
      <Card className="w-full mb-4 p-4">
        <CardContent className="flex items-center text-red-600">
          <AlertCircle className="h-5 w-5 mr-2" />
          <p>Could not load token information. The data might not be available on the blockchain.</p>
        </CardContent>
      </Card>
    );
  }
  
  const tokenDetails = data.token;
  const date = new Date(tokenDetails.metadata.timestamp);
  const formattedDate = date.toLocaleString();
  
  return (
    <Card className="w-full mb-6 border-blue-200 shadow-sm">
      <CardHeader className="bg-blue-50 rounded-t-lg py-3">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center">
              <Badge variant="outline" className="bg-blue-100 text-blue-700 mb-1 text-xs">
                Sei Blockchain
              </Badge>
              <CardTitle className="flex items-center text-sm ml-2">
                <ShieldCheck className="mr-1 h-3.5 w-3.5 text-blue-600" />
                MediLedger
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Tokenized on {formattedDate}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 h-7 p-1"
            onClick={() => handleCopyToClipboard(tokenId)}
          >
            <ClipboardCopy className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">Copy ID</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="py-2">
        <div className="space-y-1 text-xs">
          <div className="flex justify-between items-start">
            <span className="font-medium text-gray-500">Token ID:</span>
            <span className="text-right font-mono bg-gray-100 p-1 rounded text-xs max-w-[70%] truncate">{tokenId}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium text-gray-500">Owner:</span>
            <span>{tokenDetails.owner}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium text-gray-500">Record Type:</span>
            <span>{tokenDetails.metadata.tokenType || 'Health Record'}</span>
          </div>
          
          {tokenDetails.seiBlockchainRef && (
            <div className="flex justify-between items-start">
              <span className="font-medium text-gray-500">Contract:</span>
              <span className="text-right font-mono bg-gray-100 p-1 rounded text-xs max-w-[70%] truncate">
                {tokenDetails.seiBlockchainRef.contractAddress}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-blue-600 h-6 px-2 py-0"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? 'Hide Details' : 'View Details'}
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-xs h-6 px-2 py-0">
                <Share2 className="mr-1 h-3 w-3" />
                Grant Access
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Grant Access to Health Data</DialogTitle>
                <DialogDescription>
                  Share access to this health record with healthcare providers or family members.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="granteeId" className="text-right">
                    Recipient ID
                  </Label>
                  <Input
                    id="granteeId"
                    value={granteeId}
                    onChange={(e) => setGranteeId(e.target.value)}
                    placeholder="Enter recipient ID"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">
                    Permissions
                  </Label>
                  <div className="col-span-3 flex flex-col gap-2">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-2 text-blue-600" />
                      <span>Read access allows viewing health data</span>
                    </div>
                    <div className="flex items-center">
                      <Lock className="h-4 w-4 mr-2 text-red-600" />
                      <span>Write access allows modifying health data</span>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="flex space-x-2">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => handleGrantAccess('read')}
                  disabled={grantAccessMutation.isPending}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Grant Read Access
                </Button>
                <Button 
                  type="button"
                  onClick={() => handleGrantAccess('write')}
                  disabled={grantAccessMutation.isPending}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Grant Write Access
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {showDetails && (
          <div className="mt-2 border rounded-md p-2 space-y-1 text-xs">
            <h4 className="font-semibold text-xs">Blockchain Details</h4>
            
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Data Hash:</span>
                <span className="font-mono text-xs truncate max-w-[60%]">{tokenDetails.dataHash.substring(0, 14)}...</span>
              </div>
              
              {tokenDetails.transactionDetails && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Block Height:</span>
                    <span>{tokenDetails.transactionDetails.blockHeight.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Created:</span>
                    <span>{new Date(tokenDetails.transactionDetails.createdAt).toLocaleString()}</span>
                  </div>
                </>
              )}
              
              <div className="flex justify-between items-start">
                <span className="text-gray-500">Access Control:</span>
                <div className="text-right">
                  <div>Read: {tokenDetails.accessControl.readAccess.length} users</div>
                  <div>Write: {tokenDetails.accessControl.writeAccess.length} users</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TokenInfoCard;