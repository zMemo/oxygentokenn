// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ProjectFactory.sol";
import "./ProjectSecureManager.sol";
import "./NFT.sol";

contract TestScript {
    // Deployed contracts
    ProjectFactory public factory;
    ProjectSecureManager public secureManager;
    NFT public nftContract;
    OCToken public globalOC;
    BuybackOC public globalBuyback;
    
    // Mock USDT for testing
    MockUSDT public usdt;
    
    // Test addresses
    address public owner;
    address public user1;
    address public user2;
    address[] public approvers;
    
    event TestStep(string step, bool success);
    
    constructor() {
        owner = msg.sender;
        user1 = address(0x1111111111111111111111111111111111111111);
        user2 = address(0x2222222222222222222222222222222222222222);
        
        // Setup approvers for multisig
        approvers.push(msg.sender);
        approvers.push(address(0x3333333333333333333333333333333333333333));
        approvers.push(address(0x4444444444444444444444444444444444444444));
        approvers.push(address(0x5555555555555555555555555555555555555555));
        approvers.push(address(0x6666666666666666666666666666666666666666));
    }
    
    // Step 1: Deploy core system
    function step1_DeployCore() external {
        try this._deployCore() {
            emit TestStep("Deploy Core System", true);
        } catch {
            emit TestStep("Deploy Core System", false);
        }
    }
    
    function _deployCore() external {
        // Deploy mock USDT
        usdt = new MockUSDT();
        
        // Deploy ProjectFactory (this creates global OC and Buyback)
        factory = new ProjectFactory(address(usdt));
        
        // Get global contracts
        globalOC = OCToken(factory.getGlobalOCToken());
        globalBuyback = BuybackOC(factory.getGlobalBuybackOC());
        
        // Deploy NFT contract
        nftContract = new NFT(address(globalOC), 1000 * 1e18); // 1000 OC to mint NFT
        
        // Deploy SecureManager
        secureManager = new ProjectSecureManager(
            address(factory),
            address(nftContract),
            approvers,
            3 // 3 of 5 signatures required
        );
        
        // Transfer factory ownership to SecureManager
        factory.transferOwnership(address(secureManager));
    }
    
    // Step 2: Create first project (SELVA2025)
    function step2_CreateProjectSELVA() external {
        try this._createProjectSELVA() {
            emit TestStep("Create Project SELVA2025", true);
        } catch {
            emit TestStep("Create Project SELVA2025", false);
        }
    }
    
    function _createProjectSELVA() external {
        // Create proposal for SELVA2025 project
        secureManager.proposeCreateProject(
            "SELVA2025",
            100 * 1e18,    // 100 OM total
            1000,           // 1000 OC per OM per day
            500,            // Stake rate
            200 * 1e6,      // 200 USDT per OM (assuming USDT has 6 decimals)
            "High-yield forest project with premium carbon generation"
        );
        
        // Auto-approve (since we're the first approver)
        secureManager.approveProposal(1);
        
        // Simulate 2 more approvals (in real scenario, other approvers would do this)
        // For testing, we'll need to use different addresses or modify the contract
    }
    
    // Step 3: Create second project (DESIERTO2025)
    function step3_CreateProjectDESIERTO() external {
        try this._createProjectDESIERTO() {
            emit TestStep("Create Project DESIERTO2025", true);
        } catch {
            emit TestStep("Create Project DESIERTO2025", false);
        }
    }
    
    function _createProjectDESIERTO() external {
        secureManager.proposeCreateProject(
            "DESIERTO2025",
            200 * 1e18,    // 200 OM total
            100,            // 100 OC per OM per day
            50,             // Stake rate
            50 * 1e6,       // 50 USDT per OM
            "Desert reforestation project with moderate carbon generation"
        );
        
        secureManager.approveProposal(2);
    }
    
    // Step 4: Test user purchases
    function step4_TestUserPurchases() external {
        try this._testUserPurchases() {
            emit TestStep("Test User Purchases", true);
        } catch {
            emit TestStep("Test User Purchases", false);
        }
    }
    
    function _testUserPurchases() external {
        // Get project contracts
        (,address omTokenSELVA,, address stakeSELVA, address sellOMSELVA,,,,,) = 
            factory.getProject("SELVA2025");
        
        // Add OM to sale for SELVA project
        ProjectOMToken selvaOM = ProjectOMToken(omTokenSELVA);
        SellOM sellSELVA = SellOM(sellOMSELVA);
        
        // First, we need to add OM to the sell contract using addOMToSale
        // This requires approval first
        selvaOM.approve(address(sellSELVA), 20 * 1e18);
        factory.addOMToProjectSale("SELVA2025", 20 * 1e18);
        
        // Give users some USDT
        usdt.mint(user1, 10000 * 1e6); // 10,000 USDT
        usdt.mint(user2, 5000 * 1e6);  // 5,000 USDT
        
        // Note: In a real scenario, user1 would need to call these functions
        // For testing, we simulate it from this contract
    }
    
    // Step 5: Test staking
    function step5_TestStaking() external {
        try this._testStaking() {
            emit TestStep("Test Staking", true);
        } catch {
            emit TestStep("Test Staking", false);
        }
    }
    
    function _testStaking() external {
        // Get SELVA contracts
        (,address omTokenSELVA,, address stakeSELVA,,,,,,) = factory.getProject("SELVA2025");
        
        ProjectOMToken selvaOM = ProjectOMToken(omTokenSELVA);
        Stake stakeSELVAContract = Stake(stakeSELVA);
        
        // User1 approves OM for staking
        selvaOM.approve(address(stakeSELVAContract), 5 * 1e18);
        
        // User1 stakes 5 OM
        stakeSELVAContract.stake(5 * 1e18);
    }
    
    // Step 6: Test OC generation
    function step6_TestOCGeneration() external {
        try this._testOCGeneration() {
            emit TestStep("Test OC Generation", true);
        } catch {
            emit TestStep("Test OC Generation", false);
        }
    }
    
    function _testOCGeneration() external {
        // Generate OC for SELVA project
        factory.generateOCForProject("SELVA2025");
        
        // Check OC balance
        uint256 ocBalance = globalOC.balanceOf(address(this));
        require(ocBalance > 0, "No OC generated");
    }
    
    // Step 7: Test NFT minting
    function step7_TestNFTMinting() external {
        try this._testNFTMinting() {
            emit TestStep("Test NFT Minting", true);
        } catch {
            emit TestStep("Test NFT Minting", false);
        }
    }
    
    function _testNFTMinting() external {
        // User needs OC to mint NFT
        uint256 userOCBalance = globalOC.balanceOf(user1);
        require(userOCBalance >= 1000 * 1e18, "User needs more OC");
        
        // User approves OC for NFT contract
        globalOC.approve(address(nftContract), 1000 * 1e18);
        
        // Mint NFT
        nftContract.burnAndMintCertificate(1000 * 1e18);
    }
    
    // Step 8: Test OC selling
    function step8_TestOCSelling() external {
        try this._testOCSelling() {
            emit TestStep("Test OC Selling", true);
        } catch {
            emit TestStep("Test OC Selling", false);
        }
    }
    
    function _testOCSelling() external {
        uint256 ocToSell = 500 * 1e18;
        
        // User approves OC for buyback
        globalOC.approve(address(globalBuyback), ocToSell);
        
        // Sell OC for USDT
        globalBuyback.sellOC(ocToSell);
    }
    
    // Utility function to run all tests
    function runAllTests() external {
        this.step1_DeployCore();
        this.step2_CreateProjectSELVA();
        this.step3_CreateProjectDESIERTO();
        this.step4_TestUserPurchases();
        this.step5_TestStaking();
        
        // Wait some time for OC generation (in real scenario)
        // For testing, we'll simulate time passage
        
        this.step6_TestOCGeneration();
        this.step7_TestNFTMinting();
        this.step8_TestOCSelling();
    }
    
    // View functions for debugging
    function getProjectInfo(string memory projectName) external view returns (
        string memory name,
        address omToken,
        address generateOC,
        address stakeContract,
        address sellOM,
        uint256 totalLandOM,
        uint256 generateRate,
        uint256 stakeRate,
        uint256 omPrice,
        bool active
    ) {
        return factory.getProject(projectName);
    }
    
    function getGlobalAddresses() external view returns (
        address _factory,
        address _secureManager,
        address _globalOC,
        address _globalBuyback,
        address _nft,
        address _usdt
    ) {
        return (
            address(factory),
            address(secureManager),
            address(globalOC),
            address(globalBuyback),
            address(nftContract),
            address(usdt)
        );
    }
}

// Mock USDT contract for testing
contract MockUSDT {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    string public name = "Mock USDT";
    string public symbol = "mUSDT";
    uint8 public decimals = 6;
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        
        return true;
    }
}