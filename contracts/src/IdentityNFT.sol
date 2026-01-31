// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "openzeppelin-contracts/contracts/token/ERC721/ERC721.sol";
import "openzeppelin-contracts/contracts/access/Ownable.sol";
import "openzeppelin-contracts/contracts/utils/Strings.sol";

contract IdentityNFT is ERC721, Ownable {
    using Strings for uint256;

    uint256 private _currentTokenId;
    string private baseTokenURI;

    constructor(
        string memory name,
        string memory symbol,
        string memory baseURI
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _currentTokenId = 1;
        baseTokenURI = baseURI; 
    }

    function mint(address to) external onlyOwner {
        _safeMint(to, _currentTokenId);
        _currentTokenId++;
    }

    function tokenURI(uint256 tokenId)public view override returns (string memory){
        require(_ownerOf(tokenId) != address(0), "URI query for nonexistent token");
        return string(abi.encodePacked(baseTokenURI, tokenId.toString(), ".json"));
    }

    function setBaseURI(string memory newBaseURI) external onlyOwner {
        baseTokenURI = newBaseURI;
    }
}
