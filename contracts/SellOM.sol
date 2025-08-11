// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";

contract SellOM is Ownable {
    using SafeMath for uint256;
    
    IERC20 public usdt;
    IERC20 public omToken;
    uint256 public pricePerOM; // USDT per OM (e.g., 100 USDT per 1 OM)
    uint256 public availableOM; // OM tokens available for sale by Oxygen

    event OMTokenSold(address indexed buyer, uint256 omAmount, uint256 usdtAmount);
    event PriceUpdated(uint256 newPrice);
    event InventoryUpdated(uint256 newAvailableOM);

    constructor(address _usdt, address _omToken, uint256 _pricePerOM, uint256 _availableOM) Ownable(msg.sender) {
        require(_usdt != address(0), "USDT address cannot be zero");
        require(_omToken != address(0), "OM Token address cannot be zero");
        require(_pricePerOM > 0, "Price must be greater than zero");
        require(_availableOM > 0, "Available OM must be greater than zero");
        
        usdt = IERC20(_usdt);
        omToken = IERC20(_omToken);
        pricePerOM = _pricePerOM;
        availableOM = _availableOM;
    }

    function setPrice(uint256 _pricePerOM) public onlyOwner {
        require(_pricePerOM > 0, "Price must be greater than zero");
        pricePerOM = _pricePerOM;
        emit PriceUpdated(_pricePerOM);
    }

    function addOMToSale(uint256 _omAmount) public onlyOwner {
        require(_omAmount > 0, "Amount must be greater than zero");
        require(omToken.transferFrom(msg.sender, address(this), _omAmount), "OM transfer failed");
        availableOM = availableOM.add(_omAmount);
        emit InventoryUpdated(availableOM);
    }

    function buyOM(uint256 _omAmount) public {
        require(_omAmount > 0, "Amount must be greater than zero");
        require(_omAmount <= availableOM, "Not enough OM available for sale");
        
        // Calcular USDT requerido usando SafeMath
        uint256 usdtRequired = _omAmount.mul(pricePerOM).div(1e18);
        
        require(usdt.transferFrom(msg.sender, owner(), usdtRequired), "USDT payment failed");
        require(omToken.transfer(msg.sender, _omAmount), "OM transfer failed");
        
        availableOM = availableOM.sub(_omAmount);
        emit OMTokenSold(msg.sender, _omAmount, usdtRequired);
        emit InventoryUpdated(availableOM);
    }

    function withdrawUnsoldOM() public onlyOwner {
        require(availableOM > 0, "No OM to withdraw");
        uint256 amount = availableOM;
        availableOM = 0;
        require(omToken.transfer(owner(), amount), "OM transfer failed");
        emit InventoryUpdated(0);
    }

    function getAvailableOM() external view returns (uint256) {
        return availableOM;
    }

    function getPricePerOM() external view returns (uint256) {
        return pricePerOM;
    }
}