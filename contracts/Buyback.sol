// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BuybackOC is Ownable {
    IERC20 public ocToken;
    IERC20 public usdt;
    uint256 public price;

    event OCTokenSold(address indexed seller, uint256 ocAmount, uint256 usdtAmount);

    constructor(address _ocToken, address _usdt, uint256 _price) Ownable(msg.sender) {
        ocToken = IERC20(_ocToken);
        usdt = IERC20(_usdt);
        price = _price;
    }

    function setPrice(uint256 _price) public onlyOwner {
        price = _price;
    }

    function sellOC(uint256 ocAmount) public {
        require(ocToken.transferFrom(msg.sender, address(this), ocAmount), "OC transfer failed");
        uint256 usdtAmount = ocAmount * price;
        require(usdt.transfer(msg.sender, usdtAmount), "USDT transfer failed");
        emit OCTokenSold(msg.sender, ocAmount, usdtAmount);
    }
}