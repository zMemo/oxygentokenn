import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { TrendingUp, Coins, Clock, Award, AlertCircle } from 'lucide-react';
import { 
  useGetAllProjects, 
  useGetProject, 
  useStaking, 
  useStakeInfo, 
  useTokenBalance,
  useTokenApproval,
  useTransactionReceipt
} from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import { parseEther } from 'viem';

const StakingInterface: React.FC = () => {
  const { address } = useAccount();
  const { projects, isLoading: projectsLoading } = useGetAllProjects();
  const [selectedProject, setSelectedProject] = useState<string>('');

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]);
    }
  }, [projects, selectedProject]);

  if (projectsLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Staking</h2>
        <Card className="animate-pulse">
          <CardContent className="h-64">
            <div className="h-full w-full bg-slate-200 animate-pulse"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Staking</h2>
        <Card>
          <CardContent className="text-center py-8">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600 mb-2">No projects available for staking</p>
            <p className="text-sm text-slate-500">
              Projects need to be created first before staking is available.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-semibold text-slate-900 mb-2">Staking</h2>
        <p className="text-slate-600 max-w-2xl">
          Stake your OM tokens to earn OC rewards from carbon credit generation. Select a project below to manage your staking position.
        </p>
      </div>

      {/* Project Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select a Project to Stake</CardTitle>
          <CardDescription>Choose a project to stake your OM tokens</CardDescription>
        </CardHeader>
        <CardContent>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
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
        <StakingPanel projectName={selectedProject} userAddress={address || ''} />
      )}
    </div>
  );
};

interface StakingPanelProps {
  projectName: string;
  userAddress: string;
}

const StakingPanel: React.FC<StakingPanelProps> = ({ projectName, userAddress }) => {
  const [stakeAmount, setStakeAmount] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [needsApproval, setNeedsApproval] = useState(true);
  
  const { project, isLoading: projectLoading } = useGetProject(projectName);
  
  // Contract interactions
  const { 
    stake, 
    unstake, 
    claim, 
    hash: stakingHash, 
    isPending: stakingPending, 
    error: stakingError 
  } = useStaking(project?.stakeContract || '');
  
  const {
    approve,
    hash: approvalHash,
    isPending: approvalPending,
    error: approvalError
  } = useTokenApproval(project?.omToken || '');
  
  const stakeInfo = useStakeInfo(project?.stakeContract || '', userAddress);
  const { balance: omBalance } = useTokenBalance(project?.omToken || '', userAddress);
  const { balance: ocBalance } = useTokenBalance(project?.generateOC || '', userAddress);
  
  // Transaction receipts
  const { isSuccess: stakingSuccess } = useTransactionReceipt(stakingHash);
  const { isSuccess: approvalSuccess } = useTransactionReceipt(approvalHash);

  useEffect(() => {
    if (stakingSuccess) {
      console.log('Staking Successful', 'Your tokens have been staked successfully');
      setStakeAmount('');
    }
  }, [stakingSuccess]);

  useEffect(() => {
    if (approvalSuccess) {
      console.log('Approval Successful', 'You can now stake your tokens');
      setNeedsApproval(false);
    }
  }, [approvalSuccess]);

  useEffect(() => {
    if (stakingError) {
      console.error('Staking Failed', stakingError.message || 'Transaction failed');
    }
  }, [stakingError]);

  useEffect(() => {
    if (approvalError) {
      console.error('Approval Failed', approvalError.message || 'Transaction failed');
    }
  }, [approvalError]);

  if (projectLoading || !project) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card className="animate-pulse">
          <CardContent className="h-96 bg-slate-200"></CardContent>
        </Card>
        <Card className="animate-pulse">
          <CardContent className="h-96 bg-slate-200"></CardContent>
        </Card>
      </div>
    );
  }

  const handleApprove = async () => {
    if (!stakeAmount || !project) return;
    
    try {
      setIsApproving(true);
      await approve(project.stakeContract, stakeAmount);
    } catch (error) {
      console.error('Approval error:', error);
    } finally {
      setIsApproving(false);
    }
  };

  const handleStake = async () => {
    if (!stakeAmount || !project) return;
    
    try {
      await stake(stakeAmount);
    } catch (error) {
      console.error('Staking error:', error);
    }
  };

  const handleUnstake = async () => {
    try {
      await unstake();
    } catch (error) {
      console.error('Unstaking error:', error);
    }
  };

  const handleClaim = async () => {
    try {
      await claim();
    } catch (error) {
      console.error('Claiming error:', error);
    }
  };

  const canStake = parseFloat(stakeAmount) > 0 && parseFloat(stakeAmount) <= parseFloat(omBalance);
  const hasStaked = parseFloat(stakeInfo.stakedBalance) > 0;
  const hasPendingRewards = parseFloat(stakeInfo.pendingOC) > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6 animate-fade-in">
      {/* Staking Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Stake OM Tokens
          </CardTitle>
          <CardDescription>
            Stake your {projectName} OM tokens to earn OC rewards
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Balance Display */}
          <div className="bg-gray-100 p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Available OM Balance:</span>
              <span className="font-semibold text-lg text-gray-800">{parseFloat(omBalance).toLocaleString()} OM</span>
            </div>
          </div>

          {/* Stake Input */}
          <Input
            label="Amount to Stake"
            type="number"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            placeholder="Enter OM amount"
            helperText="Enter the amount of OM tokens you want to stake"
          />

          {/* Max Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStakeAmount(omBalance)}
            className="w-full"
          >
            Use Maximum Balance
          </Button>

          {/* Approval/Stake Buttons */}
          <div className="space-y-2">
            {needsApproval && canStake && (
              <Button
                variant="outline"
                className="w-full"
                onClick={handleApprove}
                loading={approvalPending || isApproving}
                disabled={!canStake}
              >
                Approve OM Tokens
              </Button>
            )}
            
            <Button
              variant="primary"
              className="w-full"
              onClick={handleStake}
              loading={stakingPending}
              disabled={!canStake || needsApproval}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Stake OM Tokens
            </Button>
          </div>

          {!canStake && stakeAmount && (
            <div className="flex items-center space-x-2 text-red-600 text-sm mt-2">
              <AlertCircle className="h-4 w-4" />
              <span>Insufficient balance or invalid amount</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Staking Info & Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Award className="h-5 w-5 mr-3 text-emerald-500" />
            Your Staking Position
          </CardTitle>
          <CardDescription>
            Current staking status for the {projectName} project
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Staking Stats */}
          <div className="space-y-4 bg-gray-100 p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Staked Amount:</span>
              <span className="font-semibold text-lg text-gray-800">{parseFloat(stakeInfo.stakedBalance).toLocaleString()} OM</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pending Rewards:</span>
              <span className="font-semibold text-lg text-green-600">{parseFloat(stakeInfo.pendingOC).toLocaleString()} OC</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Last Claim:</span>
              <span className="font-medium text-gray-700">
                {stakeInfo.lastClaimTime === '0' 
                  ? 'Never' 
                  : new Date(parseInt(stakeInfo.lastClaimTime) * 1000).toLocaleDateString()
                }
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Stake Rate:</span>
              <span className="font-medium text-gray-700">{project.stakeRate} OC per OM per time unit</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-4">
            <Button
              variant="primary"
              className="w-full"
              onClick={handleClaim}
              disabled={!hasPendingRewards}
              loading={stakingPending}
            >
              <Coins className="h-4 w-4 mr-2" />
              Claim Rewards ({parseFloat(stakeInfo.pendingOC).toFixed(2)} OC)
            </Button>
            
            <Button
              variant="outline"
              className="w-full"
              onClick={handleUnstake}
              disabled={!hasStaked}
              loading={stakingPending}
            >
              Unstake All Tokens
            </Button>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold">How Staking Works:</p>
                <p className="mt-1 text-xs">
                  Stake your OM tokens to earn OC rewards proportional to your stake and the project's carbon credit generation. Rewards can be claimed at any time.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StakingInterface;
