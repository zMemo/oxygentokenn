// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ProjectFactory.sol";
import "./NFT.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ProjectSecureManager is Ownable {
    ProjectFactory public projectFactory;
    NFT public nftContract;
    
    address[] public approversList;
    mapping(address => bool) public approvers;
    uint256 public requiredApprovals;
    
    // Proposal tracking
    struct Proposal {
        uint256 id;
        ProposalType proposalType;
        address proposer;
        bytes data;
        uint256 approvalCount;
        mapping(address => bool) hasApproved;
        bool executed;
        uint256 createdAt;
        string description;
    }
    
    enum ProposalType {
        CREATE_PROJECT,
        UPDATE_PROJECT_RATES,
        UPDATE_PROJECT_OM_PRICE,
        UPDATE_GLOBAL_OC_PRICE,
        UPDATE_PROJECT_STATUS,
        MINT_PROJECT_OM,
        ADD_OC_MINTER,
        PAUSE_TOKEN,
        UNPAUSE_TOKEN,
        SET_NFT_BURN_REQUIREMENT,
        ADD_OM_TO_SALE
    }
    
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    
    event ProposalCreated(uint256 indexed proposalId, ProposalType proposalType, address indexed proposer, string description);
    event ProposalApproved(uint256 indexed proposalId, address indexed approver);
    event ProposalExecuted(uint256 indexed proposalId, address indexed executor);
    event ApproverAdded(address indexed approver);
    event ApproverRemoved(address indexed approver);
    
    modifier onlyApprover() {
        require(approvers[msg.sender], "Not an approver");
        _;
    }
    
    constructor(
        address _projectFactory,
        address _nftContract,
        address[] memory _approvers,
        uint256 _requiredApprovals
    ) Ownable(msg.sender) {
        require(_projectFactory != address(0), "ProjectFactory address cannot be zero");
        require(_nftContract != address(0), "NFT address cannot be zero");
        require(_requiredApprovals > 0, "Invalid approval count");
        require(_requiredApprovals <= _approvers.length, "Too many approvals required");
        
        projectFactory = ProjectFactory(_projectFactory);
        nftContract = NFT(_nftContract);
        requiredApprovals = _requiredApprovals;
        
        for (uint256 i = 0; i < _approvers.length; i++) {
            require(_approvers[i] != address(0), "Approver address cannot be zero");
            require(!approvers[_approvers[i]], "Duplicate approver");
            
            approvers[_approvers[i]] = true;
            approversList.push(_approvers[i]);
        }
    }
    
    // Proposal creation functions
    function proposeCreateProject(
        string memory _projectName,
        uint256 _totalLandOM,
        uint256 _generateRate,
        uint256 _stakeRate,
        uint256 _omPrice,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "createProject(string,uint256,uint256,uint256,uint256)",
            _projectName, _totalLandOM, _generateRate, _stakeRate, _omPrice
        );
        
        _createProposal(ProposalType.CREATE_PROJECT, data, _description);
    }
    
    function proposeUpdateProjectRates(
        string memory _projectName,
        uint256 _generateRate,
        uint256 _stakeRate,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "updateProjectRates(string,uint256,uint256)",
            _projectName, _generateRate, _stakeRate
        );
        
        _createProposal(ProposalType.UPDATE_PROJECT_RATES, data, _description);
    }
    
    function proposeUpdateProjectOMPrice(
        string memory _projectName,
        uint256 _omPrice,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "updateProjectOMPrice(string,uint256)",
            _projectName, _omPrice
        );
        
        _createProposal(ProposalType.UPDATE_PROJECT_OM_PRICE, data, _description);
    }
    
    function proposeUpdateGlobalOCPrice(
        uint256 _ocPrice,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "updateGlobalOCBuybackPrice(uint256)",
            _ocPrice
        );
        
        _createProposal(ProposalType.UPDATE_GLOBAL_OC_PRICE, data, _description);
    }
    
    function proposeUpdateProjectStatus(
        string memory _projectName,
        bool _active,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "updateProjectStatus(string,bool)",
            _projectName, _active
        );
        
        _createProposal(ProposalType.UPDATE_PROJECT_STATUS, data, _description);
    }
    
    function proposeSetNFTBurnRequirement(
        uint256 _burnRequirement,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "setBurnRequirement(uint256)",
            _burnRequirement
        );
        
        _createProposal(ProposalType.SET_NFT_BURN_REQUIREMENT, data, _description);
    }

    function proposeAddOMToProjectSale(
        string memory _projectName,
        uint256 _omAmount,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "addOMToProjectSale(string,uint256)",
            _projectName,
            _omAmount
        );
        
        _createProposal(ProposalType.ADD_OM_TO_SALE, data, _description);
    }

    function proposeAddOCMinter(
        address _minter,
        string memory _description
    ) external onlyApprover {
        bytes memory data = abi.encodeWithSignature(
            "addMinter(address)",
            _minter
        );
        
        _createProposal(ProposalType.ADD_OC_MINTER, data, _description);
    }
    
    // Approval and execution
    function approveProposal(uint256 _proposalId) external onlyApprover {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.id == _proposalId, "Proposal does not exist");
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.hasApproved[msg.sender], "Already approved");
        
        proposal.hasApproved[msg.sender] = true;
        proposal.approvalCount++;
        
        emit ProposalApproved(_proposalId, msg.sender);
        
        // Auto-execute if enough approvals
        if (proposal.approvalCount >= requiredApprovals) {
            _executeProposal(_proposalId);
        }
    }
    
    function executeProposal(uint256 _proposalId) external onlyApprover {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.approvalCount >= requiredApprovals, "Not enough approvals");
        _executeProposal(_proposalId);
    }
    
    // Internal functions
    function _createProposal(
        ProposalType _type,
        bytes memory _data,
        string memory _description
    ) internal {
        proposalCount++;
        Proposal storage proposal = proposals[proposalCount];
        
        proposal.id = proposalCount;
        proposal.proposalType = _type;
        proposal.proposer = msg.sender;
        proposal.data = _data;
        proposal.approvalCount = 0;
        proposal.executed = false;
        proposal.createdAt = block.timestamp;
        proposal.description = _description;
        
        emit ProposalCreated(proposalCount, _type, msg.sender, _description);
    }
    
    function _executeProposal(uint256 _proposalId) internal {
        Proposal storage proposal = proposals[_proposalId];
        require(!proposal.executed, "Proposal already executed");
        require(proposal.approvalCount >= requiredApprovals, "Not enough approvals");
        
        proposal.executed = true;
        
        // Execute based on proposal type
        if (proposal.proposalType == ProposalType.SET_NFT_BURN_REQUIREMENT) {
            (bool success,) = address(nftContract).call(proposal.data);
            require(success, "NFT call failed");
        } else if (proposal.proposalType == ProposalType.ADD_OC_MINTER) {
            // Call addMinter on the OCToken through ProjectFactory
            (bool success,) = address(projectFactory).call(proposal.data);
            require(success, "OCToken call failed");
        } else {
            // All other calls go to ProjectFactory
            (bool success,) = address(projectFactory).call(proposal.data);
            require(success, "ProjectFactory call failed");
        }
        
        emit ProposalExecuted(_proposalId, msg.sender);
    }
    
    // Management functions
    function addApprover(address _approver) external onlyOwner {
        require(_approver != address(0), "Approver address cannot be zero");
        require(!approvers[_approver], "Already an approver");
        
        approvers[_approver] = true;
        approversList.push(_approver);
        
        emit ApproverAdded(_approver);
    }
    
    function removeApprover(address _approver) external onlyOwner {
        require(approvers[_approver], "Not an approver");
        
        approvers[_approver] = false;
        
        // Remove from array
        for (uint256 i = 0; i < approversList.length; i++) {
            if (approversList[i] == _approver) {
                approversList[i] = approversList[approversList.length - 1];
                approversList.pop();
                break;
            }
        }
        
        emit ApproverRemoved(_approver);
    }
    
    // View functions
    function getProposal(uint256 _proposalId) external view returns (
        uint256 id,
        ProposalType proposalType,
        address proposer,
        bytes memory data,
        uint256 approvalCount,
        bool executed,
        uint256 createdAt,
        string memory description
    ) {
        Proposal storage proposal = proposals[_proposalId];
        return (
            proposal.id,
            proposal.proposalType,
            proposal.proposer,
            proposal.data,
            proposal.approvalCount,
            proposal.executed,
            proposal.createdAt,
            proposal.description
        );
    }
    
    function hasApproved(uint256 _proposalId, address _approver) external view returns (bool) {
        return proposals[_proposalId].hasApproved[_approver];
    }
    
    function getApproversCount() external view returns (uint256) {
        return approversList.length;
    }
}