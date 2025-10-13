import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther, type Address } from 'viem';
import { CONTRACT_ADDRESSES, CONTRACT_ABIS } from '../config/contracts';
import { type Project, type StakeInfo } from '../types/contracts';

// Project Secure Manager hooks (for governance)
export const useProjectSecureManager = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const proposeCreateProject = async (
    projectName: string,
    totalLandOM: string,
    generateRate: string,
    stakeRate: string,
    omPrice: string,
    description: string
  ) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.projectSecureManager as Address,
      abi: CONTRACT_ABIS.projectSecureManager,
      functionName: 'proposeCreateProject',
      args: [
        projectName,
        parseEther(totalLandOM),
        parseEther(generateRate),
        parseEther(stakeRate),
        parseEther(omPrice),
        description
      ],
    });
  };

  const proposeAddOCMinter = async (
    minterAddress: string,
    description: string
  ) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.projectSecureManager as Address,
      abi: CONTRACT_ABIS.projectSecureManager,
      functionName: 'proposeAddOCMinter',
      args: [minterAddress, description],
    });
  };

  const approveProposal = async (proposalId: number) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.projectSecureManager as Address,
      abi: CONTRACT_ABIS.projectSecureManager,
      functionName: 'approveProposal',
      args: [proposalId],
    });
  };

  return {
    proposeCreateProject,
    proposeAddOCMinter,
    approveProposal,
    hash,
    isPending,
    error,
  };
};

export const useGetProject = (projectName: string) => {
  const { data, isError, isLoading, error } = useReadContract({
    address: CONTRACT_ADDRESSES.projectFactory as Address,
    abi: CONTRACT_ABIS.projectFactory,
    functionName: 'getProject',
    args: [projectName],
  });

  // Debug logging
  console.log(' useGetProject Debug:', {
    projectName,
    data,
    isError,
    isLoading,
    error,
    dataType: typeof data,
    dataIsArray: Array.isArray(data)
  });

  const project: Project | null = data && Array.isArray(data) && data.length >= 10 ? {
    name: data[0] as string,
    omToken: data[1] as string,
    generateOC: data[2] as string,
    stakeContract: data[3] as string,
    sellOM: data[4] as string,
    totalLandOM: formatEther(data[5] as bigint),
    generateRate: formatEther(data[6] as bigint),
    stakeRate: formatEther(data[7] as bigint),
    omPrice: formatEther(data[8] as bigint),
    active: data[9] as boolean,
  } : null;

  return {
    project,
    isError,
    isLoading,
    error,
  };
};

export const useGetAllProjects = () => {
  const { data, isError, isLoading, refetch, error } = useReadContract({
    address: CONTRACT_ADDRESSES.projectFactory as Address,
    abi: CONTRACT_ABIS.projectFactory,
    functionName: 'getAllProjects',
  });

  // Debug logging
  console.log(' useGetAllProjects Debug:', {
    contractAddress: CONTRACT_ADDRESSES.projectFactory,
    data,
    isError,
    isLoading,
    error,
    dataType: typeof data,
    dataIsArray: Array.isArray(data),
    dataLength: Array.isArray(data) ? data.length : 'N/A'
  });

  // Handle the case where data is undefined or empty array
  const projects = (data && Array.isArray(data) && data.length > 0) ? data as string[] : [];

  return {
    projects,
    isError,
    isLoading,
    refetch,
    error,
  };
};

// Token balance hooks
export const useTokenBalance = (tokenAddress: string, userAddress: string) => {
  const { data, isError, isLoading, refetch } = useReadContract({
    address: tokenAddress as Address,
    abi: CONTRACT_ABIS.ocToken,
    functionName: 'balanceOf',
    args: [userAddress],
  });

  const balance = data ? formatEther(data as bigint) : '0';

  return {
    balance,
    isError,
    isLoading,
    refetch,
  };
};

// Staking hooks
export const useStaking = (stakeContractAddress: string) => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const stake = async (amount: string) => {
    return writeContract({
      address: stakeContractAddress as Address,
      abi: CONTRACT_ABIS.stake,
      functionName: 'stake',
      args: [parseEther(amount)],
    });
  };

  const unstake = async () => {
    return writeContract({
      address: stakeContractAddress as Address,
      abi: CONTRACT_ABIS.stake,
      functionName: 'unstake',
    });
  };

  const claim = async () => {
    return writeContract({
      address: stakeContractAddress as Address,
      abi: CONTRACT_ABIS.stake,
      functionName: 'claim',
    });
  };

  return {
    stake,
    unstake,
    claim,
    hash,
    isPending,
    error,
  };
};

export const useStakeInfo = (stakeContractAddress: string, userAddress: string) => {
  const { data: stakedBalance } = useReadContract({
    address: stakeContractAddress as Address,
    abi: CONTRACT_ABIS.stake,
    functionName: 'stakedBalances',
    args: [userAddress],
  });

  const { data: pendingOC } = useReadContract({
    address: stakeContractAddress as Address,
    abi: CONTRACT_ABIS.stake,
    functionName: 'pendingOC',
    args: [userAddress],
  });

  const { data: lastClaimTime } = useReadContract({
    address: stakeContractAddress as Address,
    abi: CONTRACT_ABIS.stake,
    functionName: 'lastClaimTime',
    args: [userAddress],
  });

  const stakeInfo: StakeInfo = {
    stakedBalance: stakedBalance ? formatEther(stakedBalance as bigint) : '0',
    pendingOC: pendingOC ? formatEther(pendingOC as bigint) : '0',
    lastClaimTime: lastClaimTime ? (lastClaimTime as bigint).toString() : '0',
  };

  return stakeInfo;
};

// OM Token buying hooks
export const useBuyOM = (sellOMAddress: string) => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const buyOM = async (amount: string) => {
    return writeContract({
      address: sellOMAddress as Address,
      abi: CONTRACT_ABIS.sellOM,
      functionName: 'buyOM',
      args: [parseEther(amount)],
    });
  };

  return {
    buyOM,
    hash,
    isPending,
    error,
  };
};

export const useOMSaleInfo = (sellOMAddress: string) => {
  const { data: availableOM } = useReadContract({
    address: sellOMAddress as Address,
    abi: CONTRACT_ABIS.sellOM,
    functionName: 'getAvailableOM',
  });

  const { data: pricePerOM } = useReadContract({
    address: sellOMAddress as Address,
    abi: CONTRACT_ABIS.sellOM,
    functionName: 'getPricePerOM',
  });

  return {
    availableOM: availableOM ? formatEther(availableOM as bigint) : '0',
    pricePerOM: pricePerOM ? formatEther(pricePerOM as bigint) : '0',
  };
};

// OC Token selling hooks (Buyback)
export const useSellOC = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const sellOC = async (amount: string) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.globalBuybackOC as Address,
      abi: CONTRACT_ABIS.buyback,
      functionName: 'sellOC',
      args: [parseEther(amount)],
    });
  };

  return {
    sellOC,
    hash,
    isPending,
    error,
  };
};

export const useBuybackPrice = () => {
  const { data, isError, isLoading } = useReadContract({
    address: CONTRACT_ADDRESSES.globalBuybackOC as Address,
    abi: CONTRACT_ABIS.buyback,
    functionName: 'price',
  });

  return {
    price: data ? formatEther(data as bigint) : '0',
    isError,
    isLoading,
  };
};

// NFT Certificate hooks
export const useBurnAndMintNFT = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const burnAndMint = async (ocAmount: string) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.nftContract as Address,
      abi: CONTRACT_ABIS.nft,
      functionName: 'burnAndMintCertificate',
      args: [parseEther(ocAmount)],
    });
  };

  return {
    burnAndMint,
    hash,
    isPending,
    error,
  };
};

export const useNFTInfo = (userAddress: string) => {
  const { data: burnRequirement } = useReadContract({
    address: CONTRACT_ADDRESSES.nftContract as Address,
    abi: CONTRACT_ABIS.nft,
    functionName: 'burnRequirement',
  });

  const { data: nftBalance } = useReadContract({
    address: CONTRACT_ADDRESSES.nftContract as Address,
    abi: CONTRACT_ABIS.nft,
    functionName: 'balanceOf',
    args: [userAddress],
  });

  return {
    burnRequirement: burnRequirement ? formatEther(burnRequirement as bigint) : '0',
    nftBalance: nftBalance ? (nftBalance as bigint).toString() : '0',
  };
};

// Token approval hooks
export const useTokenApproval = (tokenAddress: string) => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const approve = async (spenderAddress: string, amount: string) => {
    return writeContract({
      address: tokenAddress as Address,
      abi: CONTRACT_ABIS.ocToken,
      functionName: 'approve',
      args: [spenderAddress, parseEther(amount)],
    });
  };

  return {
    approve,
    hash,
    isPending,
    error,
  };
};

// ProjectSecureManager read hooks
export const useGetProposal = (proposalId: number) => {
  const { data, isError, isLoading, refetch } = useReadContract({
    address: CONTRACT_ADDRESSES.projectSecureManager as Address,
    abi: CONTRACT_ABIS.projectSecureManager,
    functionName: 'getProposal',
    args: [proposalId],
  });

  const proposal = data && Array.isArray(data) ? {
    id: Number(data[0]),
    proposalType: Number(data[1]),
    proposer: data[2] as string,
    data: data[3] as string,
    approvalCount: Number(data[4]),
    executed: data[5] as boolean,
    createdAt: Number(data[6]),
    description: data[7] as string,
  } : null;

  return {
    proposal,
    isError,
    isLoading,
    refetch,
  };
};

export const useProposalCount = () => {
  const { data, isError, isLoading, refetch } = useReadContract({
    address: CONTRACT_ADDRESSES.projectSecureManager as Address,
    abi: CONTRACT_ABIS.projectSecureManager,
    functionName: 'proposalCount',
  });

  return {
    count: data ? Number(data) : 0,
    isError,
    isLoading,
    refetch,
  };
};

export const useIsApprover = (address: string) => {
  const { data, isError, isLoading } = useReadContract({
    address: CONTRACT_ADDRESSES.projectSecureManager as Address,
    abi: CONTRACT_ABIS.projectSecureManager,
    functionName: 'approvers',
    args: [address],
  });

  return {
    isApprover: !!data,
    isError,
    isLoading,
  };
};

export const useHasApproved = (proposalId: number, approverAddress: string) => {
  const { data, isError, isLoading } = useReadContract({
    address: CONTRACT_ADDRESSES.projectSecureManager as Address,
    abi: CONTRACT_ABIS.projectSecureManager,
    functionName: 'hasApproved',
    args: [proposalId, approverAddress],
  });

  return {
    hasApproved: !!data,
    isError,
    isLoading,
  };
};

// Transaction receipt hook
export const useTransactionReceipt = (hash: string | undefined) => {
  const { data, isError, isLoading } = useWaitForTransactionReceipt({
    hash: hash as `0x${string}`,
  });

  return {
    receipt: data,
    isError,
    isLoading,
    isSuccess: !!data,
  };
};