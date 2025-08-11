// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./OCToken.sol";
import "./Stake.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GenerateOC is Ownable {
    OCToken public ocToken;
    Stake public stakeContract;
    uint256 public rate;
    uint256 public lastGenerateTime;
    uint256 public totalLandOM; // Total OM representing all land owned by Oxygen

    event OCGenerated(address indexed caller, uint256 totalGenerated, uint256 sentToStakers);

    constructor(address _ocToken, address _stakeContract, uint256 _rate, uint256 _totalLandOM) Ownable(msg.sender) {
        require(_ocToken != address(0), "OC Token address cannot be zero");
        require(_stakeContract != address(0), "Stake contract address cannot be zero");
        require(_totalLandOM > 0, "Total land OM must be greater than zero");
        ocToken = OCToken(_ocToken);
        stakeContract = Stake(_stakeContract);
        rate = _rate;
        totalLandOM = _totalLandOM; // e.g., 100 OM for all Oxygen's land
        lastGenerateTime = block.timestamp;
    }

    function setRate(uint256 _rate) public onlyOwner {
        rate = _rate;
    }

    function generateOC() public onlyOwner {
        uint256 timeElapsed = block.timestamp - lastGenerateTime;
        require(timeElapsed > 0, "No time has elapsed since last generation");
        
        // Generate OC based on ALL land owned by Oxygen (e.g., 100 OM)
        uint256 totalOCGenerated = (totalLandOM * rate * timeElapsed) / 1e18;
        require(totalOCGenerated > 0, "No OC tokens to generate");
        
        // Check how much is currently staked by users
        uint256 totalOMStaked = stakeContract.getTotalStaked();
        
        if (totalOMStaked > 0) {
            // Calculate proportional distribution
            uint256 ocForStakers = (totalOCGenerated * totalOMStaked) / totalLandOM;
            uint256 ocForOxygen = totalOCGenerated - ocForStakers;
            
            // Send proportional OC to stakers
            if (ocForStakers > 0) {
                ocToken.mint(address(stakeContract), ocForStakers);
            }
            
            // Send remaining OC to Oxygen
            if (ocForOxygen > 0) {
                ocToken.mint(owner(), ocForOxygen);
            }
            
            emit OCGenerated(msg.sender, totalOCGenerated, ocForStakers);
        } else {
            // If no one is staking, all OC goes to Oxygen
            ocToken.mint(owner(), totalOCGenerated);
            emit OCGenerated(msg.sender, totalOCGenerated, 0);
        }
        
        lastGenerateTime = block.timestamp;
    }

    function setStakeContract(address _stakeContract) public onlyOwner {
        require(_stakeContract != address(0), "Stake contract address cannot be zero");
        stakeContract = Stake(_stakeContract);
    }

    function setTotalLandOM(uint256 _totalLandOM) public onlyOwner {
        require(_totalLandOM > 0, "Total land OM must be greater than zero");
        totalLandOM = _totalLandOM;
    }

    // View function to see current generation stats
    function getGenerationInfo() external view returns (
        uint256 _totalLandOM,
        uint256 _totalStaked,
        uint256 _rate,
        uint256 _lastGenerateTime
    ) {
        return (
            totalLandOM,
            stakeContract.getTotalStaked(),
            rate,
            lastGenerateTime
        );
    }
}