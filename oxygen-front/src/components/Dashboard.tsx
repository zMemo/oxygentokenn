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
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar Navigation */}
      {isConnected && (
        <aside className="w-64 bg-white border-r border-slate-200">
          <div className="p-6">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-slate-900 text-white">
                <Leaf className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">Oxygen</h1>
            </div>
          </div>
          <nav className="px-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-end h-20">
              {isConnected && (
                <div className="flex items-center space-x-4">
                  <WalletConnect />
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

const OverviewTab: React.FC = () => {
  const { address } = useAccount();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">Dashboard Overview</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">OC Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">0.00</div>
            <p className="text-xs text-slate-500">Oxygen Carbon Credits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Staked OM</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">0.00</div>
            <p className="text-xs text-slate-500">Oxygen Land Tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">0.00</div>
            <p className="text-xs text-slate-500">OC Tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">NFT Certificates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">0</div>
            <p className="text-xs text-slate-500">Carbon Neutrality Certificates</p>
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
