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
    'function createProject(string memory _projectName, uint256 _totalLandOM, uint256 _generateRate, uint256 _stakeRate, uint256 _omPrice) external',
    'function getProject(string memory _projectName) external view returns (string memory name, address omToken, address generateOC, address stakeContract, address sellOM, uint256 totalLandOM, uint256 generateRate, uint256 stakeRate, uint256 omPrice, bool active)',
    'function getAllProjects() external view returns (string[] memory)',
    'function getGlobalOCToken() external view returns (address)',
    'function getGlobalBuybackOC() external view returns (address)',
    'function updateProjectRates(string memory _projectName, uint256 _generateRate, uint256 _stakeRate) external',
    'function updateProjectOMPrice(string memory _projectName, uint256 _omPrice) external',
    'function updateGlobalOCBuybackPrice(uint256 _ocBuybackPrice) external',
    'function generateOCForProject(string memory _projectName) external',
    'event ProjectCreated(string indexed projectName, address omToken, address generateOC, address stakeContract, address sellOM)',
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
    'function proposeCreateProject(string memory _projectName, uint256 _totalLandOM, uint256 _generateRate, uint256 _stakeRate, uint256 _omPrice, string memory _description) external',
    'function approveProposal(uint256 _proposalId) external',
    'function getProposal(uint256 _proposalId) external view returns (uint256 id, uint8 proposalType, address proposer, bytes memory data, uint256 approvalCount, bool executed, uint256 createdAt, string memory description)',
    'function proposalCount() external view returns (uint256)',
    'function hasApproved(uint256 _proposalId, address _approver) external view returns (bool)',
    'event ProposalCreated(uint256 indexed proposalId, uint8 proposalType, address indexed proposer, string description)',
    'event ProposalApproved(uint256 indexed proposalId, address indexed approver)',
    'event ProposalExecuted(uint256 indexed proposalId, address indexed executor)',
  ],
};

// USDT token address on Amoy testnet
export const USDT_ADDRESS = '0x572a1dd04D06b47B4989fcB3CC4ea6cd4de6e7Da'; // MockUSDT from your deployment

// Amoy Polygonscan API configuration  
export const POLYGONSCAN_API = {
  baseUrl: 'https://api-amoy.polygonscan.com/api',
  apiKey: import.meta.env.VITE_POLYGONSCAN_API_KEY || '', // Add your API key to .env file
};
