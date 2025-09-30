// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";

contract SellOC is Ownable {
    using SafeMath for uint256;
    
    IERC20 public usdt;
    IERC20 public ocToken;
    uint256 public pricePerOC; // USDT per OC (e.g., 100 USDT per 1 OC)
    uint256 public availableOC; // OC tokens available for sale by Oxygen

    event OCTokenSold(address indexed buyer, uint256 ocAmount, uint256 usdtAmount);
    event PriceUpdated(uint256 newPrice);
    event InventoryUpdated(uint256 newAvailableOC);

    constructor(address _usdt, address _ocToken, uint256 _pricePerOC, uint256 _availableOC) Ownable(msg.sender) {
        require(_usdt != address(0), "USDT address cannot be zero");
        require(_ocToken != address(0), "OC Token address cannot be zero");
        require(_pricePerOC > 0, "Price must be greater than zero");
        require(_availableOC > 0, "Available OC must be greater than zero");
        
        usdt = IERC20(_usdt);
        ocToken = IERC20(_ocToken);
        pricePerOC = _pricePerOC;
        availableOC = _availableOC;
    }

    function setPrice(uint256 _pricePerOC) public onlyOwner {
        require(_pricePerOC > 0, "Price must be greater than zero");
        pricePerOC = _pricePerOC;
        emit PriceUpdated(_pricePerOC);
    }

    function addOCToSale(uint256 _ocAmount) public onlyOwner {
        require(_ocAmount > 0, "Amount must be greater than zero");
        require(ocToken.transferFrom(msg.sender, address(this), _ocAmount), "OC transfer failed");
        availableOC = availableOC.add(_ocAmount);
        emit InventoryUpdated(availableOC);
    }

    function buyOC(uint256 _ocAmount) public {
        require(_ocAmount > 0, "Amount must be greater than zero");
        require(_ocAmount <= availableOC, "Not enough OC available for sale");
        
        uint256 usdtRequired = _ocAmount.mul(pricePerOC).div(1e18);
        
        require(usdt.transferFrom(msg.sender, owner(), usdtRequired), "USDT payment failed");
        require(ocToken.transfer(msg.sender, _ocAmount), "OC transfer failed");
        
        availableOC = availableOC.sub(_ocAmount);
        emit OCTokenSold(msg.sender, _ocAmount, usdtRequired);
        emit InventoryUpdated(availableOC);
    }

    function withdrawUnsoldOC() public onlyOwner {
        require(availableOC > 0, "No OC to withdraw");
        uint256 amount = availableOC;
        availableOC = 0;
        require(ocToken.transfer(owner(), amount), "OC transfer failed");
        emit InventoryUpdated(0);
    }

    function getAvailableOC() external view returns (uint256) {
        return availableOC;
    }

    function getPricePerOC() external view returns (uint256) {
        return pricePerOC;
    }
}