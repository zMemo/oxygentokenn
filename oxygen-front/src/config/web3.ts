import { createConfig, http } from 'wagmi';
import { polygon, polygonAmoy } from 'wagmi/chains';
import { createWeb3Modal } from '@web3modal/wagmi/react';
import { defaultWagmiConfig } from '@web3modal/wagmi/react/config';

// Get projectId from environment variables
const projectId = import.meta.env.VITE_WC_PROJECT_ID || 'your-project-id';

if (!projectId) {
  console.warn('VITE_WC_PROJECT_ID is not set. Please add it to your .env file');
}

// Define metadata
const metadata = {
  name: 'Oxygen Token',
  description: 'Decentralized Carbon Credits Platform',
  url: 'https://oxygen-carbon.com',
  icons: ['https://avatars.githubusercontent.com/u/37784886']
};

// Define chains - Amoy first as primary
const chains = [polygonAmoy, polygon] as const;

// Create wagmi config
export const config = defaultWagmiConfig({
  chains,
  projectId,
  metadata,
  ssr: false,
});

// Create Web3Modal
export const web3Modal = createWeb3Modal({
  wagmiConfig: config,
  projectId,
  enableAnalytics: true,
  enableOnramp: true,
  themeMode: 'light',
  themeVariables: {
    '--w3m-color-mix': '#22c55e',
    '--w3m-color-mix-strength': 20,
    '--w3m-accent': '#22c55e',
    '--w3m-border-radius-master': '8px',
  }
});

// Network switching helper - switch to Amoy testnet
export const switchToAmoy = async () => {
  try {
    await window.ethereum?.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x13882' }], // Amoy testnet
    });
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum?.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x13882',
              chainName: 'Polygon Amoy',
              nativeCurrency: {
                name: 'MATIC',
                symbol: 'MATIC',
                decimals: 18,
              },
              rpcUrls: ['https://rpc-amoy.polygon.technology/'],
              blockExplorerUrls: ['https://amoy.polygonscan.com/'],
            },
          ],
        });
      } catch (addError) {
        console.error('Failed to add Amoy network:', addError);
      }
    }
  }
};

// Network switching helper for Polygon mainnet (backup)
export const switchToPolygon = async () => {
  try {
    await window.ethereum?.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x89' }], // Polygon mainnet
    });
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum?.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x89',
              chainName: 'Polygon',
              nativeCurrency: {
                name: 'MATIC',
                symbol: 'MATIC',
                decimals: 18,
              },
              rpcUrls: ['https://polygon-rpc.com/'],
              blockExplorerUrls: ['https://polygonscan.com/'],
            },
          ],
        });
      } catch (addError) {
        console.error('Failed to add Polygon network:', addError);
      }
    }
  }
};

declare global {
  interface Window {
    ethereum?: any;
  }
}
