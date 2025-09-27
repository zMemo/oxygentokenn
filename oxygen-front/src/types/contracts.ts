export interface ContractAddresses {
  projectFactory: string;
  globalOCToken: string;
  globalBuybackOC: string;
  nftContract: string;
  projectSecureManager: string;
}

export interface Project {
  name: string;
  omToken: string;
  generateOC: string;
  stakeContract: string;
  sellOM: string;
  totalLandOM: string;
  generateRate: string;
  stakeRate: string;
  omPrice: string;
  active: boolean;
}

export interface StakeInfo {
  stakedBalance: string;
  pendingOC: string;
  lastClaimTime: string;
}

export interface TokenBalance {
  balance: string;
  symbol: string;
  decimals: number;
}

export interface Proposal {
  id: string;
  proposalType: number;
  proposer: string;
  data: string;
  approvalCount: string;
  executed: boolean;
  createdAt: string;
  description: string;
}

export enum ProposalType {
  CREATE_PROJECT = 0,
  UPDATE_PROJECT_RATES = 1,
  UPDATE_PROJECT_OM_PRICE = 2,
  UPDATE_GLOBAL_OC_PRICE = 3,
  UPDATE_PROJECT_STATUS = 4,
  MINT_PROJECT_OM = 5,
  ADD_OC_MINTER = 6,
  PAUSE_TOKEN = 7,
  UNPAUSE_TOKEN = 8,
  SET_NFT_BURN_REQUIREMENT = 9,
  ADD_OM_TO_SALE = 10
}

export interface TransactionReceipt {
  hash: string;
  blockNumber: number;
  gasUsed: string;
  status: number;
}

export interface PolygonScanTransaction {
  hash: string;
  blockNumber: string;
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasPrice: string;
  gasUsed: string;
  isError: string;
  txreceipt_status: string;
  input: string;
  contractAddress: string;
  cumulativeGasUsed: string;
  confirmations: string;
  methodId: string;
  functionName: string;
}

export interface PolygonScanResponse<T> {
  status: string;
  message: string;
  result: T;
}
