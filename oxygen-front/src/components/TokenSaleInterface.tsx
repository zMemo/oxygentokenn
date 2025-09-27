import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ShoppingCart, Coins, DollarSign, AlertCircle, TrendingUp } from 'lucide-react';
import { 
  useGetAllProjects, 
  useGetProject, 
  useBuyOM, 
  useOMSaleInfo,
  useTokenBalance,
  useTokenApproval,
  useTransactionReceipt
} from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import { useToast } from './ui/Toaster';
import { USDT_ADDRESS } from '../config/contracts';

const TokenSaleInterface: React.FC = () => {
  const { address } = useAccount();
  const { projects, isLoading: projectsLoading } = useGetAllProjects();
  const [selectedProject, setSelectedProject] = useState<string>('');
  const { addToast } = useToast();

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]);
    }
  }, [projects, selectedProject]);

  if (projectsLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Token Trading</h2>
        <Card className="animate-pulse">
          <CardContent className="h-64"></CardContent>
        </Card>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Token Trading</h2>
        <Card>
          <CardContent className="text-center py-8">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">No projects available for trading</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Token Trading</h2>
        <p className="text-gray-600">
          Buy OM tokens from available projects to participate in carbon credit generation
        </p>
      </div>

      {/* Project Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Project</CardTitle>
          <CardDescription>Choose a project to buy OM tokens from</CardDescription>
        </CardHeader>
        <CardContent>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {projects.map((project) => (
              <option key={project} value={project}>
                {project}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {selectedProject && (
        <TokenSalePanel projectName={selectedProject} userAddress={address || ''} />
      )}
    </div>
  );
};

interface TokenSalePanelProps {
  projectName: string;
  userAddress: string;
}

const TokenSalePanel: React.FC<TokenSalePanelProps> = ({ projectName, userAddress }) => {
  const [buyAmount, setBuyAmount] = useState('');
  const [needsApproval, setNeedsApproval] = useState(true);
  
  const { project, isLoading: projectLoading } = useGetProject(projectName);
  const { addToast } = useToast();
  
  // Contract interactions
  const { 
    buyOM, 
    hash: buyHash, 
    isPending: buyPending, 
    error: buyError 
  } = useBuyOM(project?.sellOM || '');
  
  const {
    approve,
    hash: approvalHash,
    isPending: approvalPending,
    error: approvalError
  } = useTokenApproval(USDT_ADDRESS);
  
  const { availableOM, pricePerOM } = useOMSaleInfo(project?.sellOM || '');
  const { balance: usdtBalance } = useTokenBalance(USDT_ADDRESS, userAddress);
  const { balance: omBalance } = useTokenBalance(project?.omToken || '', userAddress);
  
  // Transaction receipts
  const { isSuccess: buySuccess } = useTransactionReceipt(buyHash);
  const { isSuccess: approvalSuccess } = useTransactionReceipt(approvalHash);

  useEffect(() => {
    if (buySuccess) {
      addToast({
        type: 'success',
        title: 'Purchase Successful',
        description: 'Your OM tokens have been purchased successfully',
      });
      setBuyAmount('');
    }
  }, [buySuccess, addToast]);

  useEffect(() => {
    if (approvalSuccess) {
      addToast({
        type: 'success',
        title: 'Approval Successful',
        description: 'You can now purchase OM tokens',
      });
      setNeedsApproval(false);
    }
  }, [approvalSuccess, addToast]);

  useEffect(() => {
    if (buyError) {
      addToast({
        type: 'error',
        title: 'Purchase Failed',
        description: buyError.message || 'Transaction failed',
      });
    }
  }, [buyError, addToast]);

  useEffect(() => {
    if (approvalError) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        description: approvalError.message || 'Transaction failed',
      });
    }
  }, [approvalError, addToast]);

  if (projectLoading || !project) {
    return (
      <Card className="animate-pulse">
        <CardContent className="h-96"></CardContent>
      </Card>
    );
  }

  const calculateCost = (amount: string) => {
    if (!amount || !pricePerOM) return '0';
    return (parseFloat(amount) * parseFloat(pricePerOM)).toFixed(2);
  };

  const totalCost = calculateCost(buyAmount);
  const canBuy = parseFloat(buyAmount) > 0 && 
                 parseFloat(buyAmount) <= parseFloat(availableOM) && 
                 parseFloat(totalCost) <= parseFloat(usdtBalance);

  const handleApprove = async () => {
    if (!totalCost || !project) return;
    
    try {
      await approve(project.sellOM, totalCost);
    } catch (error) {
      console.error('Approval error:', error);
    }
  };

  const handleBuy = async () => {
    if (!buyAmount || !project) return;
    
    try {
      await buyOM(buyAmount);
    } catch (error) {
      console.error('Buy error:', error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Purchase Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2" />
            Buy OM Tokens
          </CardTitle>
          <CardDescription>
            Purchase {projectName} OM tokens with USDT
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Market Info */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span>Available OM:</span>
              <span className="font-medium">{parseFloat(availableOM).toLocaleString()} OM</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Price per OM:</span>
              <span className="font-medium">${parseFloat(pricePerOM).toLocaleString()} USDT</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Your USDT Balance:</span>
              <span className="font-medium">{parseFloat(usdtBalance).toLocaleString()} USDT</span>
            </div>
          </div>

          {/* Buy Input */}
          <Input
            label="Amount of OM to Buy"
            type="number"
            value={buyAmount}
            onChange={(e) => setBuyAmount(e.target.value)}
            placeholder="Enter OM amount"
            helperText={`Cost: ${totalCost} USDT`}
          />

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {['10', '50', '100', 'Max'].map((amount) => (
              <Button
                key={amount}
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (amount === 'Max') {
                    const maxAffordable = Math.min(
                      parseFloat(availableOM),
                      parseFloat(usdtBalance) / parseFloat(pricePerOM || '1')
                    );
                    setBuyAmount(maxAffordable.toString());
                  } else {
                    setBuyAmount(amount);
                  }
                }}
              >
                {amount}
              </Button>
            ))}
          </div>

          {/* Total Cost Display */}
          {buyAmount && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-blue-800 font-medium">Total Cost:</span>
                <span className="text-blue-900 font-bold text-lg">{totalCost} USDT</span>
              </div>
            </div>
          )}

          {/* Approval/Buy Buttons */}
          <div className="space-y-2">
            {needsApproval && canBuy && (
              <Button
                variant="outline"
                className="w-full"
                onClick={handleApprove}
                loading={approvalPending}
                disabled={!canBuy}
              >
                Approve USDT Spending
              </Button>
            )}
            
            <Button
              variant="primary"
              className="w-full"
              onClick={handleBuy}
              loading={buyPending}
              disabled={!canBuy || needsApproval}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Buy OM Tokens
            </Button>
          </div>

          {!canBuy && buyAmount && (
            <div className="flex items-center space-x-2 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>
                {parseFloat(buyAmount) > parseFloat(availableOM) 
                  ? 'Not enough OM available' 
                  : 'Insufficient USDT balance'
                }
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Portfolio & Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Coins className="h-5 w-5 mr-2" />
            Your Portfolio
          </CardTitle>
          <CardDescription>
            Current holdings and project statistics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Portfolio Stats */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Your OM Balance:</span>
              <span className="font-medium">{parseFloat(omBalance).toLocaleString()} OM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Your USDT Balance:</span>
              <span className="font-medium">{parseFloat(usdtBalance).toLocaleString()} USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">OM Value (at current price):</span>
              <span className="font-medium">
                ${(parseFloat(omBalance) * parseFloat(pricePerOM || '0')).toLocaleString()} USDT
              </span>
            </div>
          </div>

          {/* Project Stats */}
          <div className="pt-4 border-t border-gray-200 space-y-3">
            <h4 className="font-medium text-gray-900">Project Statistics</h4>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Land OM:</span>
              <span className="font-medium">{parseFloat(project.totalLandOM).toLocaleString()} OM</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Generation Rate:</span>
              <span className="font-medium">{project.generateRate} OC/OM/time</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Staking Rate:</span>
              <span className="font-medium">{project.stakeRate} OC/OM/time</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Project Status:</span>
              <span className={`font-medium ${project.active ? 'text-green-600' : 'text-gray-600'}`}>
                {project.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* Action Suggestions */}
          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
            <div className="space-y-2">
              {parseFloat(omBalance) > 0 && (
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>You can stake your OM tokens to earn OC rewards</span>
                </div>
              )}
              <div className="flex items-center space-x-2 text-sm text-blue-600">
                <DollarSign className="h-4 w-4" />
                <span>OM tokens represent ownership in carbon credit generation</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TokenSaleInterface;
