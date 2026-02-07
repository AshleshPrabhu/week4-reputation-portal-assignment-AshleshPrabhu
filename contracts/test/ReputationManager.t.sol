// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../src/ReputationManager.sol";
import "../src/IdentityNFT.sol";

contract ReputationManagerTest is Test {
    ReputationManager public reputationManager;
    address public owner;
    address public validator;
    address public user1;
    address public user2;
    address public user3;
    
    uint256 constant SILVER_TIER_START = 100;
    uint256 constant GOLD_TIER_START = 500;
    string constant SILVER_BASE_URI = "ipfs://silver-metadata/";
    string constant GOLD_BASE_URI = "ipfs://gold-metadata/";
    
    bytes32 constant VALIDATOR_ROLE = keccak256("VALIDATOR");

    event XPAdded(address indexed user, uint256 amount, uint256 totalXP);
    event TierUpgraded(address indexed user, ReputationManager.Tier newTier);
    event NFTMinted(address indexed user, address nftContract, ReputationManager.Tier tier);
    event ValidatorAuthorized(address indexed validator);

    function setUp() public {
        owner = address(this);
        validator = vm.addr(1);
        user1 = vm.addr(2);
        user2 = vm.addr(3);
        user3 = vm.addr(4);
        
        reputationManager = new ReputationManager(
            SILVER_TIER_START,
            GOLD_TIER_START,
            SILVER_BASE_URI,
            GOLD_BASE_URI
        );
    }

    function testConstructor() public {
        assertEq(reputationManager.owner(), owner);
        assertEq(reputationManager.silverTierStart(), SILVER_TIER_START);
        assertEq(reputationManager.goldTierStart(), GOLD_TIER_START);
        assertTrue(reputationManager.hasRole(reputationManager.DEFAULT_ADMIN_ROLE(), owner));
        assertTrue(reputationManager.hasRole(VALIDATOR_ROLE, owner));
        assertTrue(reputationManager.silverNFT() != address(0));
        assertTrue(reputationManager.goldNFT() != address(0));
    }

    function testAuthorizeValidator() public {
        vm.expectEmit(true, false, false, false);
        emit ValidatorAuthorized(validator);
        
        reputationManager.authorizeValidator(validator);
        assertTrue(reputationManager.hasRole(VALIDATOR_ROLE, validator));
        assertTrue(reputationManager.isValidator(validator));
    }

    function testAuthorizeValidatorOnlyOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        reputationManager.authorizeValidator(validator);
        
        // Owner can authorize
        reputationManager.authorizeValidator(validator);
        assertTrue(reputationManager.isValidator(validator));
    }

    function testAddXP() public {
        uint256 xpAmount = 50;
        
        vm.expectEmit(true, false, false, true);
        emit XPAdded(user1, xpAmount, xpAmount);
        
        reputationManager.addXP(user1, xpAmount);
        
        (uint256 xp, ReputationManager.Tier tier,,) = reputationManager.getUserInfo(user1);
        assertEq(xp, xpAmount);
        assertEq(uint(tier), uint(ReputationManager.Tier.Bronze));
    }

    function testAddXPOnlyValidator() public {
        vm.prank(user1);
        vm.expectRevert();
        reputationManager.addXP(user2, 50);
        
        reputationManager.addXP(user1, 50);
        (uint256 xp,,,) = reputationManager.getUserInfo(user1);
        assertEq(xp, 50);
    }

    function testTierUpgradeToSilver() public {
        vm.expectEmit(true, false, false, true);
        emit TierUpgraded(user1, ReputationManager.Tier.Silver);
        
        reputationManager.addXP(user1, SILVER_TIER_START);
        
        (, ReputationManager.Tier tier,,) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier), uint(ReputationManager.Tier.Silver));
    }

    function testTierUpgradeToGold() public {
        vm.expectEmit(true, false, false, true);
        emit TierUpgraded(user1, ReputationManager.Tier.Gold);
        
        reputationManager.addXP(user1, GOLD_TIER_START);
        
        (, ReputationManager.Tier tier,,) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier), uint(ReputationManager.Tier.Gold));
    }

    function testIncrementalXPAndTierUpgrades() public {
        reputationManager.addXP(user1, 50); // Bronze
        (, ReputationManager.Tier tier1,,) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier1), uint(ReputationManager.Tier.Bronze));
        
        reputationManager.addXP(user1, 60); // Silver (total 110)
        (, ReputationManager.Tier tier2,,) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier2), uint(ReputationManager.Tier.Silver));
        
        reputationManager.addXP(user1, 400); // Gold (total 510)
        (, ReputationManager.Tier tier3,,) = reputationManager.getUserInfo(user1);
        assertEq(uint(tier3), uint(ReputationManager.Tier.Gold));
    }

    function testMintNFTSilverTier() public {
        reputationManager.addXP(user1, SILVER_TIER_START);
        
        vm.expectEmit(true, true, false, true);
        emit NFTMinted(user1, reputationManager.silverNFT(), ReputationManager.Tier.Silver);
        
        vm.prank(user1);
        reputationManager.mintNFT();
        
        (,, bool hasSilver, bool hasGold) = reputationManager.getUserInfo(user1);
        assertTrue(hasSilver);
        assertTrue(!hasGold);
        assertTrue(reputationManager.silverNFTUsers(user1));
        assertTrue(!reputationManager.goldNFTUsers(user1));
    }

    function testMintNFTGoldTier() public {
        reputationManager.addXP(user1, GOLD_TIER_START);
        
        // Should emit events for both silver and gold NFTs
        vm.expectEmit(true, true, false, true);
        emit NFTMinted(user1, reputationManager.silverNFT(), ReputationManager.Tier.Silver);
        
        vm.expectEmit(true, true, false, true);
        emit NFTMinted(user1, reputationManager.goldNFT(), ReputationManager.Tier.Gold);
        
        vm.prank(user1);
        reputationManager.mintNFT();
        
        (,, bool hasSilver, bool hasGold) = reputationManager.getUserInfo(user1);
        assertTrue(hasSilver);
        assertTrue(hasGold);
        assertTrue(reputationManager.silverNFTUsers(user1));
        assertTrue(reputationManager.goldNFTUsers(user1));
    }

    function testMintNFTTierTooLow() public {
        vm.prank(user1);
        vm.expectRevert(ReputationManager.TierTooLow.selector);
        reputationManager.mintNFT();
    }

    function testMintNFTAlreadyMinted() public {
        reputationManager.addXP(user1, SILVER_TIER_START);
        vm.prank(user1);
        reputationManager.mintNFT();
        
        // Try to mint again, should revert
        vm.prank(user1);
        vm.expectRevert(ReputationManager.AlreadyMinted.selector);
        reputationManager.mintNFT();
    }

    function testMintNFTGoldAfterSilver() public {
        reputationManager.addXP(user1, SILVER_TIER_START);
        vm.prank(user1);
        reputationManager.mintNFT();
        
        assertTrue(reputationManager.silverNFTUsers(user1));
        assertTrue(!reputationManager.goldNFTUsers(user1));
        
        reputationManager.addXP(user1, GOLD_TIER_START - SILVER_TIER_START);
        
        vm.expectEmit(true, true, false, true);
        emit NFTMinted(user1, reputationManager.goldNFT(), ReputationManager.Tier.Gold);
        
        vm.prank(user1);
        reputationManager.mintNFT();
        
        assertTrue(reputationManager.silverNFTUsers(user1));
        assertTrue(reputationManager.goldNFTUsers(user1));
    }

    function testGetUserInfo() public {
        (uint256 xp, ReputationManager.Tier tier, bool hasSilver, bool hasGold) = 
            reputationManager.getUserInfo(user1);
        assertEq(xp, 0);
        assertEq(uint(tier), uint(ReputationManager.Tier.Bronze));
        assertTrue(!hasSilver);
        assertTrue(!hasGold);
        
        reputationManager.addXP(user1, SILVER_TIER_START);
        (xp, tier, hasSilver, hasGold) = reputationManager.getUserInfo(user1);
        assertEq(xp, SILVER_TIER_START);
        assertEq(uint(tier), uint(ReputationManager.Tier.Silver));
        assertTrue(!hasSilver);
        assertTrue(!hasGold);
    }

    function testIsValidator() public {

        assertTrue(reputationManager.isValidator(owner));
        
        
        assertTrue(!reputationManager.isValidator(user1));

        reputationManager.authorizeValidator(validator);
        assertTrue(reputationManager.isValidator(validator));
    }

    function testNFTContractsInitialization() public {
        address silverNFTAddr = reputationManager.silverNFT();
        address goldNFTAddr = reputationManager.goldNFT();
        
        IdentityNFT silverNFT = IdentityNFT(silverNFTAddr);
        IdentityNFT goldNFT = IdentityNFT(goldNFTAddr);
        
        assertEq(silverNFT.name(), "Silver Identity NFT");
        assertEq(silverNFT.symbol(), "SILVER");
        assertEq(goldNFT.name(), "Gold Identity NFT");
        assertEq(goldNFT.symbol(), "GOLD");
        
        // ReputationManager should own the NFT contracts
        assertEq(silverNFT.owner(), address(reputationManager));
        assertEq(goldNFT.owner(), address(reputationManager));
    }

    function testMultipleUsersFlow() public {
        // Authorize validator
        reputationManager.authorizeValidator(validator);
        
        // User1: reaches silver tier
        vm.prank(validator);
        reputationManager.addXP(user1, SILVER_TIER_START);
        vm.prank(user1);
        reputationManager.mintNFT();
        
        // User2: reaches gold tier
        vm.prank(validator);
        reputationManager.addXP(user2, GOLD_TIER_START);
        vm.prank(user2);
        reputationManager.mintNFT();
        
        // User3: stays bronze
        vm.prank(validator);
        reputationManager.addXP(user3, 50);
        
        (, ReputationManager.Tier tier1, bool hasSilver1, bool hasGold1) = 
            reputationManager.getUserInfo(user1);
        assertEq(uint(tier1), uint(ReputationManager.Tier.Silver));
        assertTrue(hasSilver1);
        assertTrue(!hasGold1);
        
        (, ReputationManager.Tier tier2, bool hasSilver2, bool hasGold2) = 
            reputationManager.getUserInfo(user2);
        assertEq(uint(tier2), uint(ReputationManager.Tier.Gold));
        assertTrue(hasSilver2);
        assertTrue(hasGold2);
        
        (, ReputationManager.Tier tier3, bool hasSilver3, bool hasGold3) = 
            reputationManager.getUserInfo(user3);
        assertEq(uint(tier3), uint(ReputationManager.Tier.Bronze));
        assertTrue(!hasSilver3);
        assertTrue(!hasGold3);
    }

    function testXPAccumulation() public {
        reputationManager.addXP(user1, 30);
        reputationManager.addXP(user1, 20);
        reputationManager.addXP(user1, 15);
        
        (uint256 xp,,,) = reputationManager.getUserInfo(user1);
        assertEq(xp, 65);
    }
}