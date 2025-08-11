// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract OCToken is ERC20, Ownable, Pausable {
    mapping(address => bool) public minters;
    constructor(uint256 initialSupply) ERC20("Oxygen Carbon Credits", "OC") Ownable(msg.sender) {
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply * 10 ** decimals());
        }
        // Note: OC tokens are primarily generated through GenerateOC contract
    }

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }

    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner(), "Not authorized to mint");
        _;
    }
    
    function addMinter(address _minter) public onlyOwner {
        minters[_minter] = true;
    }
    
    function removeMinter(address _minter) public onlyOwner {
        minters[_minter] = false;
    }
    
    function mint(address to, uint256 amount) public onlyMinter whenNotPaused {
        _mint(to, amount);
    }

    function burn(uint256 amount) public whenNotPaused {
        _burn(msg.sender, amount);
    }

    // Burn function specifically for NFT minting (called by NFT contract)
    function burnFrom(address from, uint256 amount) public whenNotPaused {
        uint256 currentAllowance = allowance(from, msg.sender);
        require(currentAllowance >= amount, "Insufficient allowance for burn");
        _approve(from, msg.sender, currentAllowance - amount);
        _burn(from, amount);
    }
}