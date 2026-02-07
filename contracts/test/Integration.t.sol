// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../src/ReputationManager.sol";
import "../src/IdentityNFT.sol";

contract IntegrationTest is Test {
    ReputationManager public reputationManager;
    IdentityNFT public silverNFT;
    IdentityNFT public goldNFT;
    
    address public owner;
    address public validator1;
    address public validator2;
    address public user1;
    address public user2;
    address public user3;
    
    uint256 constant SILVER_TIER_START = 100;
    uint256 constant GOLD_TIER_START = 500;
    string constant SILVER_BASE_URI = "https://gateway.pinata.cloud/ipfs/bafkreibybkfe7tru7o5m3iow57d2uvozetp2sfaaryymm722ocgmix4yxy";
    string constant GOLD_BASE_URI = "https://gateway.pinata.cloud/ipfs/bafkreihafbxk42d22ovvkk22ssc2rwb4ah74chl2vwj4or7ck4irlmycea";

    function setUp() public {
        owner = address(this);
        validator1 = vm.addr(1);
        validator2 = vm.addr(2);
        user1 = vm.addr(3);
        user2 = vm.addr(4);
        user3 = vm.addr(5);
        
        reputationManager = new ReputationManager(
            SILVER_TIER_START,
            GOLD_TIER_START,
            SILVER_BASE_URI,
            GOLD_BASE_URI
        );
        
        silverNFT = IdentityNFT(reputationManager.silverNFT());
        goldNFT = IdentityNFT(reputationManager.goldNFT());
    }

    function testFullUserJourney() public {
        reputationManager.authorizeValidator(validator1);
        reputationManager.authorizeValidator(validator2);
        
        // start with Bronze 
        (uint256 xp, ReputationManager.Tier tier, bool hasSilver, bool hasGold) = 
            reputationManager.getUserInfo(user1);
        assertEq(xp, 0);
        assertEq(uint(tier), uint(ReputationManager.Tier.Bronze));
        assertTrue(!hasSilver);
        assertTrue(!hasGold);
        
        // Multiple validators add XP to reach Silver
        vm.prank(validator1);
        reputationManager.addXP(user1, 40);
        
        vm.prank(validator2);
        reputationManager.addXP(user1, 35);
        
        vm.prank(owner);
        reputationManager.addXP(user1, 30); // 105 XP
        
        // user reached Silver
        (xp, tier,,) = reputationManager.getUserInfo(user1);
        assertEq(xp, 105);
        assertEq(uint(tier), uint(ReputationManager.Tier.Silver));
        
        // User mints Silver NFT
        vm.prank(user1);
        reputationManager.mintNFT();
        
        // Verify Silver NFT was minted
        assertEq(silverNFT.balanceOf(user1), 1);
        assertEq(silverNFT.ownerOf(1), user1);
        assertEq(goldNFT.balanceOf(user1), 0);
        
        // Verify tokenURI points to correct metadata
        string memory silverTokenURI = silverNFT.tokenURI(1);
        assertEq(silverTokenURI, SILVER_BASE_URI);
        
        vm.prank(validator1);
        reputationManager.addXP(user1, 400); // 505 XP
        
        // Check user reached Gold tier
        (xp, tier,,) = reputationManager.getUserInfo(user1);
        assertEq(xp, 505);
        assertEq(uint(tier), uint(ReputationManager.Tier.Gold));
        
        // User mints Gold NFT
        vm.prank(user1);
        reputationManager.mintNFT();
        
        // Verify both NFTs exist
        assertEq(silverNFT.balanceOf(user1), 1);
        assertEq(goldNFT.balanceOf(user1), 1);
        assertEq(goldNFT.ownerOf(1), user1);
        
        // Verify Gold NFT tokenURI
        string memory goldTokenURI = goldNFT.tokenURI(1);
        assertEq(goldTokenURI, GOLD_BASE_URI);
        
        // Verify final user state
        (, tier, hasSilver, hasGold) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier), uint(ReputationManager.Tier.Gold));
        assertTrue(hasSilver);
        assertTrue(hasGold);
    }

    function testNFTTransferability() public {
        // Get user to Gold tier and mint NFTs
        reputationManager.addXP(user1, GOLD_TIER_START);
        vm.prank(user1);
        reputationManager.mintNFT();
        
        // Verify initial ownership
        assertEq(silverNFT.ownerOf(1), user1);
        assertEq(goldNFT.ownerOf(1), user1);
        
        // Transfer Silver NFT to user2
        vm.prank(user1);
        silverNFT.transferFrom(user1, user2, 1);
        assertEq(silverNFT.ownerOf(1), user2);
        
        // Transfer Gold NFT to user3
        vm.prank(user1);
        goldNFT.transferFrom(user1, user3, 1);
        assertEq(goldNFT.ownerOf(1), user3);
        
        // Verify balances
        assertEq(silverNFT.balanceOf(user1), 0);
        assertEq(goldNFT.balanceOf(user1), 0);
        assertEq(silverNFT.balanceOf(user2), 1);
        assertEq(goldNFT.balanceOf(user3), 1);
    }

    function testMultipleUsersWithDifferentTiers() public {
        reputationManager.authorizeValidator(validator1);
        
        // User1: Bronze tier only
        vm.prank(validator1);
        reputationManager.addXP(user1, 50);
        
        // User2: Silver tier
        vm.prank(validator1);
        reputationManager.addXP(user2, SILVER_TIER_START + 50);
        vm.prank(user2);
        reputationManager.mintNFT();
        
        // User3: Gold tier
        vm.prank(validator1);
        reputationManager.addXP(user3, GOLD_TIER_START + 100);
        vm.prank(user3);
        reputationManager.mintNFT();
        
        // Verify NFT distributions
        assertEq(silverNFT.balanceOf(user1), 0);
        assertEq(goldNFT.balanceOf(user1), 0);
        
        assertEq(silverNFT.balanceOf(user2), 1);
        assertEq(goldNFT.balanceOf(user2), 0);
        
        assertEq(silverNFT.balanceOf(user3), 1);
        assertEq(goldNFT.balanceOf(user3), 1);
        
        // Verify token ownership
        assertEq(silverNFT.ownerOf(1), user2);
        assertEq(silverNFT.ownerOf(2), user3);
        assertEq(goldNFT.ownerOf(1), user3);
    }

    function testAccessControlIntegration() public {
        assertEq(silverNFT.owner(), address(reputationManager));
        assertEq(goldNFT.owner(), address(reputationManager));
        
        // Regular users cannot mint NFTs directly
        vm.prank(user1);
        vm.expectRevert();
        silverNFT.mint(user1);
        
        vm.prank(user1);
        vm.expectRevert();
        goldNFT.mint(user1);
        
        // Only ReputationManager can mint NFTs through the proper flow
        reputationManager.addXP(user1, SILVER_TIER_START);
        vm.prank(user1);
        reputationManager.mintNFT();
        assertEq(silverNFT.balanceOf(user1), 1);
    }

    function testEventEmissionFlow() public {        
        reputationManager.addXP(user1, SILVER_TIER_START);
        
        // Listen for NFT minting event
        vm.prank(user1);
        reputationManager.mintNFT();
    }

    function testRoleBasedPermissions() public {
        // Test comprehensive role-based access control
        bytes32 validatorRole = reputationManager.VALIDATOR();
        bytes32 adminRole = reputationManager.DEFAULT_ADMIN_ROLE();
        
        // Owner has both admin and validator roles
        assertTrue(reputationManager.hasRole(adminRole, owner));
        assertTrue(reputationManager.hasRole(validatorRole, owner));
        
        // Authorize validator (only admin can do this)
        reputationManager.authorizeValidator(validator1);
        assertTrue(reputationManager.hasRole(validatorRole, validator1));
        assertTrue(!reputationManager.hasRole(adminRole, validator1));
        
        // Validator can add XP but not authorize other validators
        vm.prank(validator1);
        reputationManager.addXP(user1, 50);
        
        vm.prank(validator1);
        vm.expectRevert();
        reputationManager.authorizeValidator(validator2);
        
        // Regular user has no special permissions
        assertTrue(!reputationManager.hasRole(adminRole, user1));
        assertTrue(!reputationManager.hasRole(validatorRole, user1));
    }
}