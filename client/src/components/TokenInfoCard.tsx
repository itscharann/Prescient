import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
// Using fetch API for AJAX requests
import { useToast } from '@/hooks/use-toast';
import { ClipboardCopy, Eye, ShieldCheck, Lock, Share2 } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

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
  const [tokenDetails, setTokenDetails] = useState<TokenDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [granteeId, setGranteeId] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const { toast } = useToast();

  // Fetch token details
  React.useEffect(() => {
    const fetchTokenDetails = async () => {
      if (!tokenId) return;
      
      setIsLoading(true);
      try {
        const response = await fetch(`/api/tokens/${tokenId}`);
        const data = await response.json();
        if (data.success && data.token) {
          setTokenDetails(data.token);
        }
      } catch (error) {
        console.error('Failed to fetch token details:', error);
        toast({
          title: "Error",
          description: "Failed to load token details. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchTokenDetails();
  }, [tokenId, toast]);

  // Grant access mutation
  const grantAccessMutation = useMutation({
    mutationFn: async (data: { granteeId: string; accessType: 'read' | 'write' }) => {
      const response = await fetch(`/api/tokens/${tokenId}/access`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Access Granted",
        description: `Access successfully granted to ${granteeId}`,
      });
      setGranteeId('');
    },
    onError: (error) => {
      console.error('Failed to grant access:', error);
      toast({
        title: "Failed to Grant Access",
        description: "There was an error granting access. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGrantAccess = (accessType: 'read' | 'write') => {
    if (!granteeId) {
      toast({
        title: "Input Required",
        description: "Please enter a recipient ID to grant access.",
        variant: "destructive",
      });
      return;
    }

    grantAccessMutation.mutate({ granteeId, accessType });
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        toast({
          title: "Copied!",
          description: "Token ID copied to clipboard",
        });
      })
      .catch(() => {
        toast({
          title: "Failed to copy",
          description: "Could not copy to clipboard",
          variant: "destructive",
        });
      });
  };

  if (isLoading) {
    return (
      <Card className="w-full mb-4">
        <CardHeader>
          <CardTitle>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4"></div>
          </CardTitle>
          <CardDescription>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2 mt-2"></div>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-4/6"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!tokenDetails) {
    return (
      <Card className="w-full mb-4 border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="flex items-center text-yellow-700">
            <Eye className="mr-2 h-5 w-5" />
            Token Information
          </CardTitle>
          <CardDescription>
            Token ID: {tokenId}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-yellow-600">
            Token details are being loaded from the SEI blockchain...
          </p>
        </CardContent>
      </Card>
    );
  }

  const date = new Date(tokenDetails.metadata.timestamp);
  const formattedDate = date.toLocaleString();

  return (
    <Card className="w-full mb-4 border-blue-200 shadow-sm">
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

      <CardFooter className="py-1">
        <Dialog>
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
      </CardFooter>
    </Card>
  );
};

export default TokenInfoCard;