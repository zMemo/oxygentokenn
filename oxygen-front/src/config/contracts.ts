import { type ContractAddresses } from '../types/contracts';

// Contract addresses from environment variables
export const CONTRACT_ADDRESSES: ContractAddresses = {
  projectFactory: import.meta.env.VITE_PROJECT_FACTORY_ADDRESS || '0xD69B422A41e2EE587e2986B64b87A4d3cb39AdC8',
  globalOCToken: import.meta.env.VITE_GLOBAL_OC_TOKEN_ADDRESS || '0xe6fAe2bae6366121734D17D1AfA7E5064c0A862E',
  globalBuybackOC: import.meta.env.VITE_GLOBAL_BUYBACK_ADDRESS || '0xe5c6D3464e157975aC22dc33AB0d5Acf267FE66A',
  nftContract: import.meta.env.VITE_NFT_CONTRACT_ADDRESS || '0xdB8BE147DdA8b761EeE7b9E803460c6B8AB9E304',
  projectSecureManager: import.meta.env.VITE_PROJECT_SECURE_MANAGER_ADDRESS || '0xb7Ef3FceEf4Ab69FE19ad22B50D67092e441EAaA',
};

// Amoy testnet configuration
export const POLYGON_CONFIG = {
  chainId: 80002,
  name: 'Amoy',
  currency: 'MATIC',
  explorerUrl: 'https://amoy.polygonscan.com',
  rpcUrl: 'https://rpc-amoy.polygon.technology',
};

// Contract ABIs - simplified versions focusing on main functions
export const CONTRACT_ABIS = {
  projectFactory: [
    {
      "inputs": [{"name": "_projectName", "type": "string"}],
      "name": "getProject",
      "outputs": [
        {"name": "name", "type": "string"},
        {"name": "omToken", "type": "address"},
        {"name": "generateOC", "type": "address"},
        {"name": "stakeContract", "type": "address"},
        {"name": "sellOM", "type": "address"},
        {"name": "totalLandOM", "type": "uint256"},
        {"name": "generateRate", "type": "uint256"},
        {"name": "stakeRate", "type": "uint256"},
        {"name": "omPrice", "type": "uint256"},
        {"name": "active", "type": "bool"}
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getAllProjects",
      "outputs": [{"name": "", "type": "string[]"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getGlobalOCToken",
      "outputs": [{"name": "", "type": "address"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getGlobalBuybackOC",
      "outputs": [{"name": "", "type": "address"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getProjectCount",
      "outputs": [{"name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [{"name": "", "type": "address"}],
      "stateMutability": "view",
      "type": "function"
    }
  ],
  
  ocToken: [
    'function balanceOf(address owner) external view returns (uint256)',
    'function transfer(address to, uint256 amount) external returns (bool)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function burn(uint256 amount) external',
    'function burnFrom(address from, uint256 amount) external',
    'function totalSupply() external view returns (uint256)',
    'function decimals() external view returns (uint8)',
    'function symbol() external view returns (string)',
    'function name() external view returns (string)',
  ],
  
  projectOMToken: [
    'function balanceOf(address owner) external view returns (uint256)',
    'function transfer(address to, uint256 amount) external returns (bool)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function totalSupply() external view returns (uint256)',
    'function decimals() external view returns (uint8)',
    'function symbol() external view returns (string)',
    'function name() external view returns (string)',
  ],
  
  stake: [
    'function stake(uint256 amount) external',
    'function unstake() external',
    'function claim() external',
    'function stakedBalances(address user) external view returns (uint256)',
    'function pendingOC(address user) external view returns (uint256)',
    'function lastClaimTime(address user) external view returns (uint256)',
    'function getTotalStaked() external view returns (uint256)',
    'function rate() external view returns (uint256)',
    'event Staked(address indexed user, uint256 amount)',
    'event Unstaked(address indexed user, uint256 amount)',
    'event Claimed(address indexed user, uint256 amount)',
  ],
  
  sellOM: [
    'function buyOM(uint256 _omAmount) external',
    'function getAvailableOM() external view returns (uint256)',
    'function getPricePerOM() external view returns (uint256)',
    'function pricePerOM() external view returns (uint256)',
    'function availableOM() external view returns (uint256)',
    'event OMTokenSold(address indexed buyer, uint256 omAmount, uint256 usdtAmount)',
  ],
  
  buyback: [
    'function sellOC(uint256 ocAmount) external',
    'function price() external view returns (uint256)',
    'event OCTokenSold(address indexed seller, uint256 ocAmount, uint256 usdtAmount)',
  ],
  
  nft: [
    'function burnAndMintCertificate(uint256 ocAmount) external',
    'function burnRequirement() external view returns (uint256)',
    'function balanceOf(address owner) external view returns (uint256)',
    'function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)',
  ],
  
  projectSecureManager: [
    {
      "inputs": [
        {"name": "_projectName", "type": "string"},
        {"name": "_totalLandOM", "type": "uint256"},
        {"name": "_generateRate", "type": "uint256"},
        {"name": "_stakeRate", "type": "uint256"},
        {"name": "_omPrice", "type": "uint256"},
        {"name": "_description", "type": "string"}
      ],
      "name": "proposeCreateProject",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {"name": "_minter", "type": "address"},
        {"name": "_description", "type": "string"}
      ],
      "name": "proposeAddOCMinter",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [{"name": "_proposalId", "type": "uint256"}],
      "name": "approveProposal",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [{"name": "_proposalId", "type": "uint256"}],
      "name": "getProposal",
      "outputs": [
        {"name": "id", "type": "uint256"},
        {"name": "proposalType", "type": "uint8"},
        {"name": "proposer", "type": "address"},
        {"name": "data", "type": "bytes"},
        {"name": "approvalCount", "type": "uint256"},
        {"name": "executed", "type": "bool"},
        {"name": "createdAt", "type": "uint256"},
        {"name": "description", "type": "string"}
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "proposalCount",
      "outputs": [{"name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {"name": "_proposalId", "type": "uint256"},
        {"name": "_approver", "type": "address"}
      ],
      "name": "hasApproved",
      "outputs": [{"name": "", "type": "bool"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [{"name": "_approver", "type": "address"}],
      "name": "approvers",
      "outputs": [{"name": "", "type": "bool"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "requiredApprovals",
      "outputs": [{"name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [{"name": "", "type": "address"}],
      "stateMutability": "view",
      "type": "function"
    }
  ],
};

// USDT token address on Amoy testnet
export const USDT_ADDRESS = '0x572a1dd04D06b47B4989fcB3CC4ea6cd4de6e7Da'; // MockUSDT from your deployment

// Amoy Polygonscan API configuration  
export const POLYGONSCAN_API = {
  baseUrl: 'https://api-amoy.polygonscan.com/api',
  apiKey: import.meta.env.VITE_POLYGONSCAN_API_KEY || '', // Add your API key to .env file
};
