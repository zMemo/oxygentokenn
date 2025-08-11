// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./OCToken.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract NFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    OCToken public ocToken;
    uint256 public burnRequirement;

    constructor(address _ocToken, uint256 _burnRequirement) ERC721("Carbon Neutrality Certificate", "CNC") Ownable(msg.sender) {
        ocToken = OCToken(_ocToken);
        burnRequirement = _burnRequirement;
    }

    // Override transfer functions to make NFT Soulbound
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(from == address(0), "Soulbound: Transfer not allowed");
        return super._update(to, tokenId, auth);
    }

    function setBurnRequirement(uint256 _burnRequirement) public onlyOwner {
        burnRequirement = _burnRequirement;
    }

    function burnAndMintCertificate(uint256 ocAmount) public {
        require(ocAmount >= burnRequirement, "Insufficient OC amount");
        // Burn OC tokens (they are destroyed, not transferred)
        ocToken.burnFrom(msg.sender, ocAmount);
        uint256 tokenId = _tokenIds.current();
        _tokenIds.increment();
        _safeMint(msg.sender, tokenId);
    }
}