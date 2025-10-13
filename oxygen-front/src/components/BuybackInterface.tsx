import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ArrowLeftRight, DollarSign, AlertCircle, TrendingDown } from 'lucide-react';
import { 
  useSellOC, 
  useBuybackPrice,
  useTokenBalance,
  useTokenApproval,
  useTransactionReceipt
} from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import { CONTRACT_ADDRESSES } from '../config/contracts';

const BuybackInterface: React.FC = () => {
  const { address } = useAccount();
  const [sellAmount, setSellAmount] = useState('');
  const [needsApproval, setNeedsApproval] = useState(true);
  
  // Contract interactions
  const { 
    sellOC, 
    hash: sellHash, 
    isPending: sellPending, 
    error: sellError 
  } = useSellOC();
  
  const {
    approve,
    hash: approvalHash,
    isPending: approvalPending,
    error: approvalError
  } = useTokenApproval(CONTRACT_ADDRESSES.globalOCToken);
  
  const { price: buybackPrice, isLoading: priceLoading } = useBuybackPrice();
  const { balance: ocBalance, refetch: refetchOCBalance } = useTokenBalance(CONTRACT_ADDRESSES.globalOCToken, address || '');
  
  // Transaction receipts
  const { isSuccess: sellSuccess } = useTransactionReceipt(sellHash);
  const { isSuccess: approvalSuccess } = useTransactionReceipt(approvalHash);

  useEffect(() => {
    if (sellSuccess) {
      console.log('Sell Successful', 'Your OC tokens have been sold successfully');
      setSellAmount('');
      refetchOCBalance();
    }
  }, [sellSuccess, refetchOCBalance]);

  useEffect(() => {
    if (approvalSuccess) {
      console.log('Approval Successful', 'You can now sell your OC tokens');
      setNeedsApproval(false);
    }
  }, [approvalSuccess]);

  useEffect(() => {
    if (sellError) {
      console.error('Sell Failed', sellError.message || 'Transaction failed');
    }
  }, [sellError]);

  useEffect(() => {
    if (approvalError) {
      console.error('Approval Failed', approvalError.message || 'Transaction failed');
    }
  }, [approvalError]);

  const calculateUSDTReceived = (amount: string) => {
    if (!amount || !buybackPrice) return '0';
    return (parseFloat(amount) * parseFloat(buybackPrice)).toFixed(2);
  };

  const usdtReceived = calculateUSDTReceived(sellAmount);
  const canSell = parseFloat(sellAmount) > 0 && parseFloat(sellAmount) <= parseFloat(ocBalance);

  const handleApprove = async () => {
    if (!sellAmount) return;
    
    try {
      await approve(CONTRACT_ADDRESSES.globalBuybackOC, sellAmount);
    } catch (error) {
      console.error('Approval error:', error);
    }
  };

  const handleSell = async () => {
    if (!sellAmount) return;
    
    try {
      await sellOC(sellAmount);
    } catch (error) {
      console.error('Sell error:', error);
    }
  };

  if (priceLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">OC Token Buyback</h2>
        <Card className="animate-pulse">
          <CardContent className="h-64"></CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-semibold text-slate-900 mb-2">OC Token Buyback</h2>
        <p className="text-slate-600 max-w-2xl">
          Sell your OC (Oxygen Carbon) tokens back to the protocol for USDT. This feature provides liquidity and price stability for the OC token.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sell Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ArrowLeftRight className="h-5 w-5 mr-2 text-slate-600" />
              Sell OC Tokens
            </CardTitle>
            <CardDescription>
              Exchange your OC tokens for USDT at the current buyback price
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Market Info */}
            <div className="bg-slate-50 p-4 border border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-600">Current Buyback Price:</span>
                <span className="font-semibold text-lg text-slate-900">${parseFloat(buybackPrice).toLocaleString()} USDT per OC</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-600">Your OC Balance:</span>
                <span className="font-semibold text-lg text-slate-900">{parseFloat(ocBalance).toLocaleString()} OC</span>
              </div>
            </div>

            {/* Sell Input */}
            <Input
              label="Amount of OC to Sell"
              type="number"
              value={sellAmount}
              onChange={(e) => setSellAmount(e.target.value)}
              placeholder="Enter OC amount"
              helperText={`You will receive: ${usdtReceived} USDT`}
            />

            {/* Quick Amount Buttons */}
            <div className="grid grid-cols-4 gap-2">
              {['25%', '50%', '75%', '100%'].map((percentage) => (
                <Button
                  key={percentage}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const percent = parseFloat(percentage) / 100;
                    const amount = (parseFloat(ocBalance) * percent).toString();
                    setSellAmount(amount);
                  }}
                >
                  {percentage}
                </Button>
              ))}
            </div>

            {/* USDT Received Display */}
            {sellAmount && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-green-800 font-medium">You will receive:</span>
                  <span className="text-green-900 font-bold text-xl">{usdtReceived} USDT</span>
                </div>
              </div>
            )}

            {/* Approval/Sell Buttons */}
            <div className="space-y-2">
              {needsApproval && canSell && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleApprove}
                  loading={approvalPending}
                  disabled={!canSell}
                >
                  Approve OC Tokens
                </Button>
              )}
              
              <Button
                variant="primary"
                className="w-full"
                onClick={handleSell}
                loading={sellPending}
                disabled={!canSell || needsApproval}
              >
                <TrendingDown className="h-4 w-4 mr-2" />
                Sell OC Tokens
              </Button>
            </div>

            {!canSell && sellAmount && (
              <div className="flex items-center space-x-2 text-red-600 text-sm mt-2">
                <AlertCircle className="h-4 w-4" />
                <span>Insufficient OC balance or invalid amount</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info & Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="h-5 w-5 mr-3 text-slate-600" />
              Buyback Information
            </CardTitle>
            <CardDescription>
              Understanding the OC token buyback mechanism
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Current Stats */}
            <div className="space-y-4 bg-slate-50 p-4 border border-slate-200">
              <h4 className="font-semibold text-slate-900">Your Position</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Buyback Price:</span>
                  <span className="font-medium text-slate-700">${parseFloat(buybackPrice).toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Your OC Holdings:</span>
                  <span className="font-medium text-slate-700">{parseFloat(ocBalance).toLocaleString()} OC</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Portfolio Value:</span>
                  <span className="font-medium text-slate-700">
                    ${(parseFloat(ocBalance) * parseFloat(buybackPrice)).toLocaleString()} USDT
                  </span>
                </div>
              </div>
            </div>

            {/* How it Works */}
            <div className="pt-4">
              <h4 className="font-semibold text-slate-900 mb-3">How Buyback Works</h4>
              <ul className="space-y-2 text-sm text-slate-600 list-disc list-inside">
                <li>The protocol buys back OC tokens at a fixed price.</li>
                <li>This provides liquidity and price stability.</li>
                <li>You receive USDT immediately upon selling.</li>
                <li>The buyback price is set by project administrators.</li>
              </ul>
            </div>

            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-semibold">Important Note:</p>
                  <p className="mt-1 text-xs">
                    Selling OC tokens is irreversible. Make sure you want to exit your position before proceeding.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Suggestions */}
            <div className="pt-4 border-t border-slate-200">
              <h4 className="font-medium text-slate-900 mb-2">Alternatives</h4>
              <div className="space-y-2 text-sm text-slate-600">
                <p>• Consider burning OC tokens to mint NFT certificates</p>
                <p>• Hold OC tokens as proof of carbon credit ownership</p>
                <p>• Use OC tokens in future protocol features</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BuybackInterface;
