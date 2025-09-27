import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { Leaf, TrendingUp, Coins, Award, Settings, BarChart3 } from 'lucide-react';
import WalletConnect from './WalletConnect';
import ProjectsList from './ProjectsList';
import StakingInterface from './StakingInterface';
import TokenSaleInterface from './TokenSaleInterface';
import BuybackInterface from './BuybackInterface';
import NFTInterface from './NFTInterface';
import TransactionHistory from './TransactionHistory';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

type TabType = 'overview' | 'projects' | 'staking' | 'trading' | 'buyback' | 'nft' | 'history';

const Dashboard: React.FC = () => {
  const { isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: BarChart3 },
    { id: 'projects' as TabType, label: 'Projects', icon: Leaf },
    { id: 'staking' as TabType, label: 'Staking', icon: TrendingUp },
    { id: 'trading' as TabType, label: 'Trading', icon: Coins },
    { id: 'buyback' as TabType, label: 'Buyback', icon: Settings },
    { id: 'nft' as TabType, label: 'Certificates', icon: Award },
    { id: 'history' as TabType, label: 'History', icon: BarChart3 },
  ];

  const renderContent = () => {
    if (!isConnected) {
      return (
        <div className="flex items-center justify-center min-h-[400px]">
          <WalletConnect />
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'projects':
        return <ProjectsList />;
      case 'staking':
        return <StakingInterface />;
      case 'trading':
        return <TokenSaleInterface />;
      case 'buyback':
        return <BuybackInterface />;
      case 'nft':
        return <NFTInterface />;
      case 'history':
        return <TransactionHistory />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Oxygen Carbon Credits</h1>
                <p className="text-xs text-gray-500">Decentralized Carbon Credit Platform</p>
              </div>
            </div>
            
            {isConnected && (
              <div className="flex items-center space-x-4">
                <WalletConnect />
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          {isConnected && (
            <div className="lg:w-64">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

const OverviewTab: React.FC = () => {
  const { address } = useAccount();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
        <p className="text-gray-600">
          Welcome to Oxygen Carbon Credits platform. Manage your carbon credits, stake tokens, and earn rewards.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">OC Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.00</div>
            <p className="text-xs text-gray-500">Oxygen Carbon Credits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Staked OM</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.00</div>
            <p className="text-xs text-gray-500">Oxygen Land Tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.00</div>
            <p className="text-xs text-gray-500">OC Tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">NFT Certificates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-gray-500">Carbon Neutrality Certificates</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No recent activity</p>
            <p className="text-sm">Start by exploring the projects or staking your tokens</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
