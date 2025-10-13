import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { Award, Flame, AlertCircle, ExternalLink } from 'lucide-react';
import { 
  useBurnAndMintNFT, 
  useNFTInfo,
  useTokenBalance,
  useTokenApproval,
  useTransactionReceipt
} from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import { CONTRACT_ADDRESSES, POLYGON_CONFIG } from '../config/contracts';

const NFTInterface: React.FC = () => {
  const { address } = useAccount();
  const [burnAmount, setBurnAmount] = useState('');
  const [needsApproval, setNeedsApproval] = useState(true);
  
  // Contract interactions
  const { 
    burnAndMint, 
    hash: mintHash, 
    isPending: mintPending, 
    error: mintError 
  } = useBurnAndMintNFT();
  
  const {
    approve,
    hash: approvalHash,
    isPending: approvalPending,
    error: approvalError
  } = useTokenApproval(CONTRACT_ADDRESSES.globalOCToken);
  
  const { burnRequirement, nftBalance } = useNFTInfo(address || '');
  const { balance: ocBalance, refetch: refetchOCBalance } = useTokenBalance(CONTRACT_ADDRESSES.globalOCToken, address || '');
  
  // Transaction receipts
  const { isSuccess: mintSuccess } = useTransactionReceipt(mintHash);
  const { isSuccess: approvalSuccess } = useTransactionReceipt(approvalHash);

  useEffect(() => {
    if (mintSuccess) {
      console.log('Certificate Minted!', 'Your Carbon Neutrality Certificate has been minted successfully');
      setBurnAmount('');
      refetchOCBalance();
    }
  }, [mintSuccess, refetchOCBalance]);

  useEffect(() => {
    if (approvalSuccess) {
      console.log('Approval Successful', 'You can now burn your OC tokens to mint an NFT');
      setNeedsApproval(false);
    }
  }, [approvalSuccess]);

  useEffect(() => {
    if (mintError) {
      console.error('Minting Failed', mintError.message || 'Transaction failed');
    }
  }, [mintError]);

  useEffect(() => {
    if (approvalError) {
      console.error('Approval Failed', approvalError.message || 'Transaction failed');
    }
  }, [approvalError]);

  const canMint = parseFloat(burnAmount) >= parseFloat(burnRequirement) && 
                  parseFloat(burnAmount) <= parseFloat(ocBalance);

  const handleApprove = async () => {
    if (!burnAmount) return;
    
    try {
      await approve(CONTRACT_ADDRESSES.nftContract, burnAmount);
    } catch (error) {
      console.error('Approval error:', error);
    }
  };

  const handleBurnAndMint = async () => {
    if (!burnAmount) return;
    
    try {
      await burnAndMint(burnAmount);
    } catch (error) {
      console.error('Burn and mint error:', error);
    }
  };

  const openNFTInPolygonScan = () => {
    window.open(`${POLYGON_CONFIG.explorerUrl}/address/${CONTRACT_ADDRESSES.nftContract}`, '_blank');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-semibold text-slate-900 mb-2">Carbon Neutrality Certificates</h2>
        <p className="text-slate-600 max-w-2xl">
          Burn your OC tokens to mint permanent, soulbound NFT certificates, providing verifiable proof of your commitment to carbon neutrality.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Minting Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Flame className="h-5 w-5 mr-2" />
              Burn & Mint Certificate
            </CardTitle>
            <CardDescription>
              Burn OC tokens to mint a permanent Carbon Neutrality Certificate NFT
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Requirements Info */}
            <div className="bg-gray-100 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Minimum Burn Requirement:</span>
                <span className="font-semibold text-lg text-gray-800">{parseFloat(burnRequirement).toLocaleString()} OC</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Your OC Balance:</span>
                <span className="font-semibold text-lg text-gray-800">{parseFloat(ocBalance).toLocaleString()} OC</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Your Certificates:</span>
                <span className="font-semibold text-lg text-gray-800">{nftBalance} NFT(s)</span>
              </div>
            </div>

            {/* Burn Input */}
            <Input
              label="Amount of OC to Burn"
              type="number"
              value={burnAmount}
              onChange={(e) => setBurnAmount(e.target.value)}
              placeholder="Enter OC amount"
              helperText={`Minimum: ${parseFloat(burnRequirement).toLocaleString()} OC`}
            />

            {/* Quick Amount Buttons */}
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBurnAmount(burnRequirement)}
              >
                Minimum
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBurnAmount((parseFloat(burnRequirement) * 2).toString())}
              >
                2x Min
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBurnAmount(ocBalance)}
              >
                All
              </Button>
            </div>

            {/* Burn Amount Display */}
            {burnAmount && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-red-800 font-medium">OC to Burn:</span>
                  <span className="text-red-900 font-bold text-xl">{parseFloat(burnAmount).toLocaleString()} OC</span>
                </div>
                <p className="text-xs text-red-700 mt-1 text-center">
                  ⚠️ Burned tokens are permanently destroyed.
                </p>
              </div>
            )}

            {/* Approval/Mint Buttons */}
            <div className="space-y-2">
              {needsApproval && canMint && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleApprove}
                  loading={approvalPending}
                  disabled={!canMint}
                >
                  Approve OC Tokens
                </Button>
              )}
              
              <Button
                variant="primary"
                className="w-full"
                onClick={handleBurnAndMint}
                loading={mintPending}
                disabled={!canMint || needsApproval}
              >
                <Award className="h-4 w-4 mr-2" />
                Burn & Mint Certificate
              </Button>
            </div>

            {!canMint && burnAmount && (
              <div className="flex items-center space-x-2 text-red-600 text-sm mt-2">
                <AlertCircle className="h-4 w-4" />
                <span>
                  {parseFloat(burnAmount) < parseFloat(burnRequirement) 
                    ? 'Amount below minimum requirement' 
                    : 'Insufficient OC balance'
                  }
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* NFT Info & Collection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-3 text-emerald-500" />
              Your Certificates
            </CardTitle>
            <CardDescription>
              Your Carbon Neutrality Certificate NFT collection
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Collection Stats */}
            <div className="bg-gray-100 p-4 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Certificates Owned:</span>
                <span className="font-semibold text-2xl text-gray-800">{nftBalance}</span>
              </div>
            </div>

            {/* Certificate Display */}
            <div className="pt-4">
              {parseInt(nftBalance) > 0 ? (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800">Your Collection</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {Array.from({ length: parseInt(nftBalance) }, (_, i) => (
                      <div key={i} className="bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Award className="h-6 w-6 text-green-600" />
                            <span className="font-semibold text-green-800">Certificate #{i + 1}</span>
                          </div>
                          <span className="text-xs font-medium text-green-700 bg-green-200 px-2.5 py-1 rounded-full">
                            Soulbound
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-2">
                          This non-transferable NFT represents your commitment to carbon neutrality.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                  <Award className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 font-semibold mb-2">No certificates yet</p>
                  <p className="text-sm text-gray-500">
                    Burn OC tokens to mint your first certificate
                  </p>
                </div>
              )}
            </div>

            {/* Contract Link */}
            <div className="pt-4 border-t border-gray-200">
              <Button
                variant="ghost"
                size="sm"
                onClick={openNFTInPolygonScan}
                className="w-full justify-center"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Contract on PolygonScan
              </Button>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold">About Certificates:</p>
                  <ul className="mt-2 space-y-1 text-xs list-disc list-inside">
                    <li>Soulbound NFTs (cannot be transferred)</li>
                    <li>Permanent proof of carbon neutrality</li>
                    <li>Requires burning OC tokens</li>
                    <li>Each certificate is unique and verifiable</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NFTInterface;
