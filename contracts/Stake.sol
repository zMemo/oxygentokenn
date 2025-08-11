// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Stake is Ownable {
    IERC20 public omToken;
    IERC20 public ocToken;
    uint256 public rate;
    uint256 public totalStaked;
    mapping(address => uint256) public stakedBalances;
    mapping(address => uint256) public lastClaimTime;
    mapping(address => uint256) public pendingOC;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event Claimed(address indexed user, uint256 amount);

    constructor(address _omToken, address _ocToken, uint256 _rate) Ownable(msg.sender) {
        omToken = IERC20(_omToken);
        ocToken = IERC20(_ocToken);
        rate = _rate;
    }

    function setRate(uint256 _rate) public onlyOwner {
        rate = _rate;
    }

    function stake(uint256 amount) public {
        require(omToken.transferFrom(msg.sender, address(this), amount), "OM transfer failed");
        stakedBalances[msg.sender] += amount;
        totalStaked += amount;
        lastClaimTime[msg.sender] = block.timestamp; // Initialize claim time
        emit Staked(msg.sender, amount);
    }

    function unstake() public {
        uint256 amount = stakedBalances[msg.sender];
        require(amount > 0, "No tokens staked");
        stakedBalances[msg.sender] = 0;
        totalStaked -= amount;
        lastClaimTime[msg.sender] = block.timestamp;
        require(omToken.transfer(msg.sender, amount), "OM transfer failed");
        emit Unstaked(msg.sender, amount);
    }

    function claim() public {
        uint256 amount = calculateOC(msg.sender);
        require(amount > 0, "No OC tokens to claim");
        pendingOC[msg.sender] = 0;
        lastClaimTime[msg.sender] = block.timestamp;
        require(ocToken.transfer(msg.sender, amount), "OC transfer failed");
        emit Claimed(msg.sender, amount);
    }

    function calculateOC(address user) internal view returns (uint256) {
        if (stakedBalances[user] == 0) {
            return 0;
        }
        
        uint256 timeElapsed = block.timestamp - lastClaimTime[user];
        if (timeElapsed == 0) {
            return 0;
        }
        
        // Simple time-based calculation using the rate
        // This will be supplemented by OC tokens sent from GenerateOC contract
        uint256 ocAmount = (stakedBalances[user] * rate * timeElapsed) / 1e18;
        
        // Ensure we don't exceed available balance in contract
        uint256 contractBalance = ocToken.balanceOf(address(this));
        if (ocAmount > contractBalance) {
            ocAmount = contractBalance;
        }
        
        return ocAmount;
    }

    function fundStaking(uint256 amount) public onlyOwner {
        require(ocToken.transferFrom(msg.sender, address(this), amount), "OC transfer failed");
    }

    function getTotalStaked() external view returns (uint256) {
        return totalStaked;
    }
}