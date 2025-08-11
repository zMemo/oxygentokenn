// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ProjectOMToken.sol";
import "./OCToken.sol";
import "./generateOC.sol";
import "./Stake.sol";
import "./SellOM.sol";
import "./Buyback.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
//0x350a51aa0395f2ab6ce1dc739e4a8475cbccdd7bc7a75f5faf1383735635c2bf
contract ProjectFactory is Ownable {
    // Global OC Token (shared across all projects)
    OCToken public globalOCToken;
    // Global Buyback contract (shared across all projects)
    BuybackOC public globalBuybackOC;
    
    // Project tracking
    struct Project {
        string name;                    // e.g., "SELVA2025"
        ProjectOMToken omToken;        // Project-specific OM token
        GenerateOC generateOCContract; // Project-specific OC generator
        Stake stakeContract;           // Project-specific staking
        SellOM sellOMContract;         // Project-specific OM sales
        uint256 totalLandOM;           // Total OM for this project
        uint256 generateRate;          // OC generation rate
        uint256 stakeRate;             // Staking reward rate
        uint256 omPrice;               // Price per OM in USDT
        bool active;                   // Project status
        uint256 createdAt;             // Creation timestamp
    }
    
    mapping(string => Project) public projects;
    string[] public projectNames;
    address public usdtToken;
    
    event ProjectCreated(
        string indexed projectName,
        address omToken,
        address generateOC,
        address stakeContract,
        address sellOM
    );
    
    event ProjectStatusUpdated(string indexed projectName, bool active);
    
    constructor(address _usdtToken) Ownable(msg.sender) {
        require(_usdtToken != address(0), "USDT address cannot be zero");
        usdtToken = _usdtToken;
        
        // Deploy global OC token
        globalOCToken = new OCToken(0); // No initial supply
        
        // Deploy global Buyback contract
        globalBuybackOC = new BuybackOC(address(globalOCToken), _usdtToken, 50); // Default price 50 USDT per OC
    }
    
    function createProject(
        string memory _projectName,
        uint256 _totalLandOM,
        uint256 _generateRate,
        uint256 _stakeRate,
        uint256 _omPrice
    ) external onlyOwner {
        require(bytes(_projectName).length > 0, "Project name cannot be empty");
        require(!projects[_projectName].active, "Project already exists");
        require(_totalLandOM > 0, "Total land OM must be greater than zero");
        require(_generateRate > 0, "Generate rate must be greater than zero");
        require(_omPrice > 0, "OM price must be greater than zero");
        
        // Deploy project-specific OM token
        string memory omTokenName = string(abi.encodePacked("Oxygen Land Token ", _projectName));
        string memory omTokenSymbol = string(abi.encodePacked("OM_", _projectName));
        ProjectOMToken omToken = new ProjectOMToken(omTokenName, omTokenSymbol, _totalLandOM);
        
        // Deploy project-specific Stake contract
        Stake stakeContract = new Stake(address(omToken), address(globalOCToken), _stakeRate);
        
        // Deploy project-specific GenerateOC contract
        GenerateOC generateOCContract = new GenerateOC(
            address(globalOCToken),
            address(stakeContract),
            _generateRate,
            _totalLandOM
        );
        
        // Deploy project-specific SellOM contract
        SellOM sellOMContract = new SellOM(usdtToken, address(omToken), _omPrice, _totalLandOM);
        
        // Set up permissions - Add generateOC contract as minter
        globalOCToken.addMinter(address(generateOCContract));
        
        // Store project data
        projects[_projectName] = Project({
            name: _projectName,
            omToken: omToken,
            generateOCContract: generateOCContract,
            stakeContract: stakeContract,
            sellOMContract: sellOMContract,
            totalLandOM: _totalLandOM,
            generateRate: _generateRate,
            stakeRate: _stakeRate,
            omPrice: _omPrice,
            active: true,
            createdAt: block.timestamp
        });
        
        projectNames.push(_projectName);
        
        emit ProjectCreated(
            _projectName,
            address(omToken),
            address(generateOCContract),
            address(stakeContract),
            address(sellOMContract)
        );
    }
    
    // Project management functions
    function updateProjectStatus(string memory _projectName, bool _active) external onlyOwner {
        require(projects[_projectName].createdAt > 0, "Project does not exist");
        projects[_projectName].active = _active;
        emit ProjectStatusUpdated(_projectName, _active);
    }
    
    function updateProjectRates(
        string memory _projectName,
        uint256 _generateRate,
        uint256 _stakeRate
    ) external onlyOwner {
        Project storage project = projects[_projectName];
        require(project.active, "Project is not active");
        
        project.generateRate = _generateRate;
        project.stakeRate = _stakeRate;
        
        project.generateOCContract.setRate(_generateRate);
        project.stakeContract.setRate(_stakeRate);
    }
    
    function updateProjectOMPrice(
        string memory _projectName,
        uint256 _omPrice
    ) external onlyOwner {
        Project storage project = projects[_projectName];
        require(project.active, "Project is not active");
        
        project.omPrice = _omPrice;
        project.sellOMContract.setPrice(_omPrice);
    }
    
    function updateGlobalOCBuybackPrice(uint256 _ocBuybackPrice) external onlyOwner {
        globalBuybackOC.setPrice(_ocBuybackPrice);
    }
    
    function addOMToProjectSale(string memory _projectName, uint256 _omAmount) external onlyOwner {
        Project storage project = projects[_projectName];
        require(project.active, "Project is not active");
        
        // Transfer OM from owner to SellOM contract
        require(project.omToken.transferFrom(msg.sender, address(project.sellOMContract), _omAmount), "OM transfer failed");
        project.sellOMContract.addOMToSale(_omAmount);
    }
    
    function generateOCForProject(string memory _projectName) external onlyOwner {
        Project storage project = projects[_projectName];
        require(project.active, "Project is not active");
        project.generateOCContract.generateOC();
    }
    
    // View functions
    function getProject(string memory _projectName) external view returns (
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
        Project storage project = projects[_projectName];
        return (
            project.name,
            address(project.omToken),
            address(project.generateOCContract),
            address(project.stakeContract),
            address(project.sellOMContract),
            project.totalLandOM,
            project.generateRate,
            project.stakeRate,
            project.omPrice,
            project.active
        );
    }
    
    function getAllProjects() external view returns (string[] memory) {
        return projectNames;
    }
    
    function getProjectCount() external view returns (uint256) {
        return projectNames.length;
    }
    
    function getGlobalOCToken() external view returns (address) {
        return address(globalOCToken);
    }
    
    function setGlobalOCToken(address _newOCToken) external onlyOwner {
        require(_newOCToken != address(0), "OCToken address cannot be zero");
        globalOCToken = OCToken(_newOCToken);
    }
    
    function getGlobalBuybackOC() external view returns (address) {
        return address(globalBuybackOC);
    }
}