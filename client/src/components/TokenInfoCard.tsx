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
            Token details are being loaded from the Sei blockchain...
          </p>
        </CardContent>
      </Card>
    );
  }

  const date = new Date(tokenDetails.metadata.timestamp);
  const formattedDate = date.toLocaleString();

  return (
    <Card className="w-full mb-4 border-blue-200 animate-fade-in-slow">
      <CardHeader className="bg-blue-50 rounded-t-lg">
        <div className="flex justify-between items-start animate-slide-down-fade">
          <div>
            <Badge variant="outline" className="bg-blue-100 text-blue-700 mb-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Sei Blockchain
            </Badge>
            <CardTitle className="flex items-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <ShieldCheck className="mr-2 h-5 w-5 text-blue-600 animate-pulse-subtle" />
              MediLedger
            </CardTitle>
            <CardDescription className="mt-1 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              Tokenized on {formattedDate}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 transition-all duration-300 hover:scale-105 animate-fade-in"
            style={{ animationDelay: '0.5s' }}
            onClick={() => handleCopyToClipboard(tokenId)}
          >
            <ClipboardCopy className="h-4 w-4 mr-1" />
            Copy ID
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        <div className="space-y-2 text-sm animate-fade-in-slow" style={{ animationDelay: '0.6s' }}>
          <div className="flex justify-between items-start animate-slide-left-fade" style={{ animationDelay: '0.7s' }}>
            <span className="font-medium text-gray-500">Token ID:</span>
            <span className="text-right font-mono bg-gray-100 p-1 rounded text-xs max-w-[70%] truncate">{tokenId}</span>
          </div>
          
          <div className="flex justify-between animate-slide-right-fade" style={{ animationDelay: '0.8s' }}>
            <span className="font-medium text-gray-500">Owner:</span>
            <span>{tokenDetails.owner}</span>
          </div>
          
          <div className="flex justify-between animate-slide-left-fade" style={{ animationDelay: '0.9s' }}>
            <span className="font-medium text-gray-500">Record Type:</span>
            <span>{tokenDetails.metadata.tokenType || 'Health Record'}</span>
          </div>
          
          {tokenDetails.seiBlockchainRef && (
            <div className="flex justify-between items-start animate-slide-right-fade" style={{ animationDelay: '1s' }}>
              <span className="font-medium text-gray-500">Contract:</span>
              <span className="text-right font-mono bg-gray-100 p-1 rounded text-xs max-w-[70%] truncate">
                {tokenDetails.seiBlockchainRef.contractAddress}
              </span>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full mt-4 text-blue-600 border-blue-200 hover:bg-blue-50 transition-all duration-300 hover:scale-105 animate-fade-in"
          style={{ animationDelay: '1.1s' }}
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? 'Hide Details' : 'View Details'}
        </Button>

        {showDetails && (
          <div className="mt-4 border rounded-md p-3 space-y-3 text-sm animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h4 className="font-semibold animate-slide-down-fade" style={{ animationDelay: '0.3s' }}>Blockchain Details</h4>
            
            <div className="space-y-1">
              <div className="flex justify-between animate-slide-left-fade" style={{ animationDelay: '0.4s' }}>
                <span className="text-gray-500">Data Hash:</span>
                <span className="font-mono text-xs truncate max-w-[60%]">{tokenDetails.dataHash.substring(0, 14)}...</span>
              </div>
              
              {tokenDetails.transactionDetails && (
                <>
                  <div className="flex justify-between animate-slide-right-fade" style={{ animationDelay: '0.5s' }}>
                    <span className="text-gray-500">Block Height:</span>
                    <span>{tokenDetails.transactionDetails.blockHeight.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between animate-slide-left-fade" style={{ animationDelay: '0.6s' }}>
                    <span className="text-gray-500">Created:</span>
                    <span>{new Date(tokenDetails.transactionDetails.createdAt).toLocaleString()}</span>
                  </div>
                </>
              )}
              
              <div className="flex justify-between items-start animate-slide-right-fade" style={{ animationDelay: '0.7s' }}>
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

      <CardFooter className="flex-col">
        <Separator className="mb-4 animate-fade-in" style={{ animationDelay: '1.2s' }} />
        <Dialog>
          <DialogTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full mb-2 transition-all duration-300 hover:scale-105 animate-slide-up-fade"
              style={{ animationDelay: '1.3s' }}
            >
              <Share2 className="mr-2 h-4 w-4" />
              Grant Access
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] animate-fade-in-slow">
            <DialogHeader className="animate-slide-down-fade">
              <DialogTitle>Grant Access to Health Data</DialogTitle>
              <DialogDescription>
                Share access to this health record with healthcare providers or family members.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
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
              <div className="grid grid-cols-4 items-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <Label className="text-right">
                  Permissions
                </Label>
                <div className="col-span-3 flex flex-col gap-2">
                  <div className="flex items-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
                    <Eye className="h-4 w-4 mr-2 text-blue-600" />
                    <span>Read access allows viewing health data</span>
                  </div>
                  <div className="flex items-center animate-fade-in" style={{ animationDelay: '0.5s' }}>
                    <Lock className="h-4 w-4 mr-2 text-red-600" />
                    <span>Write access allows modifying health data</span>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="flex space-x-2 animate-slide-up-fade" style={{ animationDelay: '0.6s' }}>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => handleGrantAccess('read')}
                disabled={grantAccessMutation.isPending}
                className="transition-all duration-300 hover:scale-105"
              >
                <Eye className="h-4 w-4 mr-2" />
                Grant Read Access
              </Button>
              <Button 
                type="button"
                onClick={() => handleGrantAccess('write')}
                disabled={grantAccessMutation.isPending}
                className="transition-all duration-300 hover:scale-105"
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