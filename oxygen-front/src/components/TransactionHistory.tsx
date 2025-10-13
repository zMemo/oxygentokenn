import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { History, ExternalLink, Filter, Clock, CheckCircle, XCircle } from 'lucide-react';
import { usePolygonScan, useTransactionMonitor } from '../hooks/usePolygonScan';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import { type PolygonScanTransaction } from '../types/contracts';
import { POLYGON_CONFIG } from '../config/contracts';

const TransactionHistory: React.FC = () => {
  const { address } = useAccount();
  const [transactions, setTransactions] = useState<PolygonScanTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  
  const polygonScan = usePolygonScan();
  const { monitoredTransactions } = useTransactionMonitor();

  useEffect(() => {
    if (address) {
      loadTransactions();
    }
  }, [address, page]);

  const loadTransactions = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const txs = await polygonScan.getTransactions(address, 0, 99999999, page, 20);
      if (txs) {
        setTransactions(prev => page === 1 ? txs : [...prev, ...txs]);
      }
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesFilter = filter === 'all' || 
      (filter === 'success' && tx.txreceipt_status === '1') ||
      (filter === 'failed' && tx.txreceipt_status === '0');
    
    const matchesSearch = !searchTerm || 
      tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.functionName && tx.functionName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const openInPolygonScan = (hash: string) => {
    window.open(`${POLYGON_CONFIG.explorerUrl}/tx/${hash}`, '_blank');
  };

  if (!address) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Transaction History</h2>
        <Card>
          <CardContent className="text-center py-8">
            <History className="h-12 w-12 mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600">Connect your wallet to view transaction history</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">Transaction History</h2>
        <p className="text-slate-600">
          View your transaction history and monitor pending transactions
        </p>
      </div>

      {/* Monitored Transactions */}
      {monitoredTransactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Pending Transactions
            </CardTitle>
            <CardDescription>
              Transactions currently being monitored
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {monitoredTransactions.map(([hash, data]) => (
                <div key={hash} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-yellow-600 border-t-transparent"></div>
                    <div>
                      <p className="font-mono text-sm">{hash.slice(0, 10)}...{hash.slice(-8)}</p>
                      <p className="text-xs text-yellow-700">
                        Status: {data.status === '1' ? 'Success' : data.status === '0' ? 'Failed' : 'Pending'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openInPolygonScan(hash)}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Search */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by hash, address, or function name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as 'all' | 'success' | 'failed')}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Transactions</option>
                <option value="success">Successful</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <History className="h-5 w-5 mr-2" />
              Transaction History
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadTransactions()}
              loading={loading}
            >
              Refresh
            </Button>
          </CardTitle>
          <CardDescription>
            Your recent transactions on Polygon network
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading && transactions.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <History className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">No transactions found</p>
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                  className="mt-2"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((tx) => (
                <TransactionItem key={tx.hash} transaction={tx} />
              ))}
              
              {transactions.length >= page * 20 && (
                <div className="text-center pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => p + 1)}
                    loading={loading}
                  >
                    Load More
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface TransactionItemProps {
  transaction: PolygonScanTransaction;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
  const isSuccess = transaction.txreceipt_status === '1';
  const isFailed = transaction.txreceipt_status === '0';
  
  const formatDate = (timestamp: string) => {
    return new Date(parseInt(timestamp) * 1000).toLocaleString();
  };

  const formatValue = (value: string) => {
    const eth = parseFloat(value) / 1e18;
    return eth.toFixed(6);
  };

  const formatGas = (gasUsed: string, gasPrice: string) => {
    const gas = parseFloat(gasUsed) * parseFloat(gasPrice) / 1e18;
    return gas.toFixed(6);
  };

  const openInPolygonScan = () => {
    window.open(`${POLYGON_CONFIG.explorerUrl}/tx/${transaction.hash}`, '_blank');
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-2">
            {isSuccess ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : isFailed ? (
              <XCircle className="h-4 w-4 text-red-600" />
            ) : (
              <Clock className="h-4 w-4 text-yellow-600" />
            )}
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              isSuccess ? 'bg-green-100 text-green-800' : 
              isFailed ? 'bg-red-100 text-red-800' : 
              'bg-yellow-100 text-yellow-800'
            }`}>
              {isSuccess ? 'Success' : isFailed ? 'Failed' : 'Pending'}
            </span>
            {transaction.functionName && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {transaction.functionName}
              </span>
            )}
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Hash:</span>
              <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                {transaction.hash.slice(0, 10)}...{transaction.hash.slice(-8)}
              </code>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
              <div>
                <span className="font-medium">To:</span> {transaction.to.slice(0, 6)}...{transaction.to.slice(-4)}
              </div>
              <div>
                <span className="font-medium">Value:</span> {formatValue(transaction.value)} MATIC
              </div>
              <div>
                <span className="font-medium">Gas:</span> {formatGas(transaction.gasUsed, transaction.gasPrice)} MATIC
              </div>
              <div>
                <span className="font-medium">Block:</span> #{transaction.blockNumber}
              </div>
            </div>
            
            <div className="text-xs text-gray-500">
              {formatDate(transaction.timeStamp)}
            </div>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={openInPolygonScan}
          className="ml-4"
        >
          <ExternalLink className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default TransactionHistory;
