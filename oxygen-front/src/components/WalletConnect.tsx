import React, { useState, useEffect, useRef } from 'react';
import { useAccount, useConnect, useDisconnect, useChainId } from 'wagmi';
import { Wallet, LogOut, AlertTriangle, ChevronDown, User, Copy } from 'lucide-react';
import Button from './ui/Button';
import { Card, CardContent } from './ui/Card';
import { switchToAmoy } from '../config/web3';

const WalletConnect: React.FC = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isOnPolygon = chainId === 137; // Polygon mainnet
  const isOnAmoy = chainId === 80002; // Polygon Amoy testnet

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      // You could add a toast notification here
      console.log('✅ Dirección copiada al portapapeles');
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setShowDropdown(false);
  };

  if (isConnected) {
    return (
      <div className="relative" ref={dropdownRef}>
        {/* Wallet Button */}
        <Button
          variant="outline"
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-2 min-w-[200px]"
        >
          <div className="flex items-center space-x-2">
            <div className={`h-2 w-2 rounded-full ${(isOnPolygon || isOnAmoy) ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <User className="h-4 w-4" />
            <span className="font-mono text-sm">
              {address && formatAddress(address)}
            </span>
          </div>
          <ChevronDown className={`h-4 w-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
        </Button>

        {/* Dropdown Menu */}
        {showDropdown && (
          <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <div className="p-4">
              {/* Account Info */}
              <div className="space-y-3 pb-3 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                  <Wallet className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium">Wallet Connected</span>
                </div>
                
                <div className="space-y-2">
                  <p className="text-xs text-gray-600">Address:</p>
                  <div className="flex items-center space-x-2">
                    <p className="font-mono text-sm bg-gray-100 p-2 rounded flex-1">
                      {address}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyAddress}
                      className="p-1"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Network Status */}
              <div className="py-3 border-b border-gray-100">
                {!isOnPolygon && !isOnAmoy && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm text-yellow-800">
                        Red incorrecta - Cambia a Amoy testnet
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 w-full"
                      onClick={switchToAmoy}
                    >
                      Cambiar a Amoy
                    </Button>
                  </div>
                )}

                {(isOnPolygon || isOnAmoy) && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-800">
                        Conectado a {isOnPolygon ? 'Polygon Mainnet' : 'Amoy Testnet'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3">
                <Button
                  variant="ghost"
                  onClick={handleDisconnect}
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Desconectar Wallet
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4">
        <div className="text-center">
          <Wallet className="h-12 w-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Connect Your Wallet</h3>
          <p className="text-sm text-gray-600 mb-4">
            Connect your wallet to interact with Oxygen Carbon Credits
          </p>
        </div>

        <div className="space-y-2">
          {connectors.map((connector) => (
            <Button
              key={connector.uid}
              variant="outline"
              className="w-full justify-center"
              onClick={() => connect({ connector })}
              loading={isPending}
            >
              {connector.name}
            </Button>
          ))}
        </div>

        <div className="text-xs text-gray-500 text-center">
          Make sure you're on the Amoy testnet to interact with the contracts
        </div>
      </CardContent>
    </Card>
  );
};

export default WalletConnect;
