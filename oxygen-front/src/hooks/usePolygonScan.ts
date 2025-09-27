import { useState, useEffect, useCallback } from 'react';
import { type PolygonScanTransaction, type PolygonScanResponse } from '../types/contracts';
import { POLYGONSCAN_API } from '../config/contracts';

export const usePolygonScan = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makeRequest = async <T>(params: Record<string, string>): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const url = new URL(POLYGONSCAN_API.baseUrl);
      
      // Add API key if available
      if (POLYGONSCAN_API.apiKey) {
        params.apikey = POLYGONSCAN_API.apiKey;
      } else {
        console.warn('No PolygonScan API key provided. Some requests may fail or be rate limited.');
      }

      // Add all parameters
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });

      console.log('🔍 PolygonScan API Request:', url.toString());

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ HTTP Error Response:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const data: PolygonScanResponse<T> = await response.json();
      
      console.log('📊 PolygonScan API Response:', data);
      
      if (data.status !== '1') {
        console.error('❌ API Error:', data.message, data.result);
        
        // Handle specific API key errors
        if (data.result && typeof data.result === 'string' && data.result.includes('Invalid API Key')) {
          throw new Error('❌ API Key inválida.');
        }
        
        throw new Error(data.message || 'API request failed');
      }

      console.log('✅ PolygonScan API Success:', data.result);
      return data.result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('❌ PolygonScan API error:', errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Get transactions for an address
  const getTransactions = async (
    address: string,
    startBlock = 0,
    endBlock = 99999999,
    page = 1,
    offset = 100
  ) => {
    return makeRequest<PolygonScanTransaction[]>({
      module: 'account',
      action: 'txlist',
      address: address.toLowerCase(),
      startblock: startBlock.toString(),
      endblock: endBlock.toString(),
      page: page.toString(),
      offset: offset.toString(),
      sort: 'desc',
    });
  };

  // Get internal transactions for an address
  const getInternalTransactions = async (
    address: string,
    startBlock = 0,
    endBlock = 99999999,
    page = 1,
    offset = 100
  ) => {
    return makeRequest<PolygonScanTransaction[]>({
      module: 'account',
      action: 'txlistinternal',
      address: address.toLowerCase(),
      startblock: startBlock.toString(),
      endblock: endBlock.toString(),
      page: page.toString(),
      offset: offset.toString(),
      sort: 'desc',
    });
  };

  // Get ERC20 token transfers for an address
  const getTokenTransfers = async (
    address: string,
    contractAddress?: string,
    startBlock = 0,
    endBlock = 99999999,
    page = 1,
    offset = 100
  ) => {
    const params: Record<string, string> = {
      module: 'account',
      action: 'tokentx',
      address: address.toLowerCase(),
      startblock: startBlock.toString(),
      endblock: endBlock.toString(),
      page: page.toString(),
      offset: offset.toString(),
      sort: 'desc',
    };

    if (contractAddress) {
      params.contractaddress = contractAddress.toLowerCase();
    }

    return makeRequest<PolygonScanTransaction[]>(params);
  };

  // Get transaction details by hash
  const getTransactionByHash = async (txHash: string) => {
    return makeRequest<PolygonScanTransaction>({
      module: 'proxy',
      action: 'eth_getTransactionByHash',
      txhash: txHash,
    });
  };

  // Get contract ABI (if verified)
  const getContractABI = async (contractAddress: string) => {
    return makeRequest<string>({
      module: 'contract',
      action: 'getabi',
      address: contractAddress.toLowerCase(),
    });
  };

  // Get contract source code (if verified)
  const getContractSource = async (contractAddress: string) => {
    return makeRequest<Record<string, unknown>>({
      module: 'contract',
      action: 'getsourcecode',
      address: contractAddress.toLowerCase(),
    });
  };

  // Get MATIC balance for an address
  const getBalance = async (address: string) => {
    const result = await makeRequest<string>({
      module: 'account',
      action: 'balance',
      address: address.toLowerCase(),
      tag: 'latest',
    });

    return result;
  };

  // Get ERC20 token balance
  const getTokenBalance = async (
    address: string,
    contractAddress: string
  ) => {
    return makeRequest<string>({
      module: 'account',
      action: 'tokenbalance',
      contractaddress: contractAddress.toLowerCase(),
      address: address.toLowerCase(),
      tag: 'latest',
    });
  };

  // Get gas price
  const getGasPrice = async () => {
    return makeRequest<string>({
      module: 'proxy',
      action: 'eth_gasPrice',
    });
  };

  // Verify transaction status
  const getTransactionStatus = async (txHash: string) => {
    return makeRequest<{ status: string }>({
      module: 'transaction',
      action: 'gettxreceiptstatus',
      txhash: txHash,
    });
  };

  // Test API connection
  const testApiConnection = async () => {
    console.log('🧪 Testing PolygonScan API connection...');
    return makeRequest<string>({
      module: 'proxy',
      action: 'eth_gasPrice',
    });
  };

  return {
    loading,
    error,
    getTransactions,
    getInternalTransactions,
    getTokenTransfers,
    getTransactionByHash,
    getContractABI,
    getContractSource,
    getBalance,
    getTokenBalance,
    getGasPrice,
    getTransactionStatus,
    testApiConnection,
  };
};

// Hook for monitoring specific contract events
export const useContractEvents = (contractAddress: string, fromBlock = 0) => {
  const [events, setEvents] = useState<PolygonScanTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const polygonScan = usePolygonScan();

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const transactions = await polygonScan.getTransactions(
        contractAddress,
        fromBlock,
        99999999,
        1,
        100
      );

      if (transactions) {
        setEvents(transactions);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch events';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [contractAddress, fromBlock, polygonScan]);

  useEffect(() => {
    if (contractAddress) {
      fetchEvents();
    }
  }, [contractAddress, fetchEvents]);

  return {
    events,
    loading,
    error,
    refetch: fetchEvents,
  };
};

// Hook for real-time transaction monitoring
export const useTransactionMonitor = () => {
  const [monitoredTxs, setMonitoredTxs] = useState<Map<string, Record<string, unknown>>>(new Map());
  const polygonScan = usePolygonScan();

  const monitorTransaction = async (txHash: string) => {
    const checkStatus = async () => {
      const status = await polygonScan.getTransactionStatus(txHash);
      const transaction = await polygonScan.getTransactionByHash(txHash);

      setMonitoredTxs(prev => new Map(prev.set(txHash, {
        status: status?.status,
        transaction,
        lastChecked: Date.now(),
      })));

      // If transaction is still pending, check again after 5 seconds
      if (status?.status === '0' || !status) {
        setTimeout(() => checkStatus(), 5000);
      }
    };

    checkStatus();
  };

  const getTransactionStatus = (txHash: string) => {
    return monitoredTxs.get(txHash);
  };

  const removeTransaction = (txHash: string) => {
    setMonitoredTxs(prev => {
      const newMap = new Map(prev);
      newMap.delete(txHash);
      return newMap;
    });
  };

  return {
    monitorTransaction,
    getTransactionStatus,
    removeTransaction,
    monitoredTransactions: Array.from(monitoredTxs.entries()),
  };
};
