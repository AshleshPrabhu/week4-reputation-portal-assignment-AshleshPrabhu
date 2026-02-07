// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../src/IdentityNFT.sol";

contract IdentityNFTTest is Test {
    IdentityNFT public identityNFT;
    address public owner;
    address public user1;
    address public user2;
    string constant NAME = "Test Identity NFT";
    string constant SYMBOL = "TINFT";  
    string constant BASE_URI = "ipfs://test-base-uri/";

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    function setUp() public {
        owner = address(this);
        user1 = vm.addr(1);
        user2 = vm.addr(2);
        
        identityNFT = new IdentityNFT(NAME, SYMBOL, BASE_URI);
    }

    function testConstructor() public {
        assertEq(identityNFT.name(), NAME);
        assertEq(identityNFT.symbol(), SYMBOL);
        assertEq(identityNFT.owner(), owner);
    }

    function testMint() public {
        vm.expectEmit(true, true, true, true);
        emit Transfer(address(0), user1, 1);
        
        identityNFT.mint(user1);
        
        assertEq(identityNFT.balanceOf(user1), 1);
        assertEq(identityNFT.ownerOf(1), user1);
    }

    function testMintMultiple() public {
        identityNFT.mint(user1);
        identityNFT.mint(user2);
        identityNFT.mint(user1); 
        
        assertEq(identityNFT.balanceOf(user1), 2);
        assertEq(identityNFT.balanceOf(user2), 1);
        assertEq(identityNFT.ownerOf(1), user1);
        assertEq(identityNFT.ownerOf(2), user2);
        assertEq(identityNFT.ownerOf(3), user1);
    }

    function testMintOnlyOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        identityNFT.mint(user2);
        
        identityNFT.mint(user1);
        assertEq(identityNFT.balanceOf(user1), 1);
    }

    function testTokenURI() public {
        identityNFT.mint(user1);
    
        string memory tokenUri = identityNFT.tokenURI(1);
        assertEq(tokenUri, BASE_URI);
    }

    function testTokenURINonexistentToken() public {
        vm.expectRevert("URI query for nonexistent token");
        identityNFT.tokenURI(1);
    }

    function testSetBaseURI() public {
        string memory newBaseURI = "ipfs://new-base-uri/";
        
        identityNFT.mint(user1);
        
        identityNFT.setBaseURI(newBaseURI);
        
        string memory tokenUri = identityNFT.tokenURI(1);
        assertEq(tokenUri, newBaseURI);
    }

    function testSetBaseURIOnlyOwner() public {
        string memory newBaseURI = "ipfs://new-base-uri/";
        
        vm.prank(user1);
        vm.expectRevert();
        identityNFT.setBaseURI(newBaseURI);

        identityNFT.setBaseURI(newBaseURI);
        
        identityNFT.mint(user1);
        assertEq(identityNFT.tokenURI(1), newBaseURI);
    }

    function testTransfer() public {
        identityNFT.mint(user1);
        assertEq(identityNFT.ownerOf(1), user1);
        
        vm.prank(user1);
        identityNFT.transferFrom(user1, user2, 1);
        
        assertEq(identityNFT.ownerOf(1), user2);
        assertEq(identityNFT.balanceOf(user1), 0);
        assertEq(identityNFT.balanceOf(user2), 1);
    }

    function testApproveAndTransfer() public {
        identityNFT.mint(user1);
        
        vm.prank(user1);
        identityNFT.approve(user2, 1);
        
        vm.prank(user2);
        identityNFT.transferFrom(user1, user2, 1);
        
        assertEq(identityNFT.ownerOf(1), user2);
    }

    function testSupportsInterface() public {
        assertTrue(identityNFT.supportsInterface(0x80ac58cd)); // ERC721
        assertTrue(identityNFT.supportsInterface(0x5b5e139f)); // ERC721Metadata
        assertTrue(identityNFT.supportsInterface(0x01ffc9a7)); // ERC165
    }
}