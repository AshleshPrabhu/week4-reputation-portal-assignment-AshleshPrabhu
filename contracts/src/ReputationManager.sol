// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IdentityNFT} from "./IdentityNFT.sol";
import "openzeppelin-contracts/contracts/access/AccessControl.sol";

contract ReputationManager is AccessControl {
    address public owner;
    bytes32 public constant VALIDATOR = keccak256("VALIDATOR");

    address public immutable goldNFT;
    address public immutable silverNFT;
    uint256 public immutable silverTierStart;
    uint256 public immutable goldTierStart;

    mapping(address => bool) public goldNFTUsers;
    mapping(address => bool) public silverNFTUsers;

    event XPAdded(address indexed user, uint256 amount, uint256 totalXP);
    event TierUpgraded(address indexed user, Tier newTier);
    event NFTMinted(address indexed user, address nftContract, Tier tier);
    event ValidatorAuthorized(address indexed validator);

    enum Tier {
        Bronze,
        Silver,
        Gold
    }

    struct User {
        uint256 xp;
        Tier tier;
    }

    mapping(address => User) public users;

    error Unauthorized();
    error TierTooLow();
    error AlreadyMinted();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor( uint256 _silverTierStart, uint256 _goldTierStart, string memory silverBaseURI, string memory goldBaseURI) {
        owner = msg.sender;

        silverTierStart = _silverTierStart;
        goldTierStart = _goldTierStart;

        silverNFT = address(
            new IdentityNFT("Silver Identity NFT", "SILVER", silverBaseURI)
        );

        goldNFT = address(
            new IdentityNFT("Gold Identity NFT", "GOLD", goldBaseURI)
        );

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(VALIDATOR, msg.sender);
    }

    function authorizeValidator(address _validator) external onlyOwner {
        _grantRole(VALIDATOR, _validator);
        emit ValidatorAuthorized(_validator);
    }

    function addXP(address userAddr, uint256 amount) external onlyRole(VALIDATOR){
        User storage user = users[userAddr];

        user.xp += amount;

        if (user.xp >= goldTierStart && user.tier != Tier.Gold) {
            user.tier = Tier.Gold;
            emit TierUpgraded(userAddr, Tier.Gold);
        } 
        else if (user.xp >= silverTierStart && user.tier == Tier.Bronze) {
            user.tier = Tier.Silver;
            emit TierUpgraded(userAddr, Tier.Silver);
        }

        emit XPAdded(userAddr, amount, user.xp);
    }

    function mintNFT() external {
        User memory user = users[msg.sender];

        if (user.tier == Tier.Gold) {
            if (goldNFTUsers[msg.sender]) revert AlreadyMinted();

            if (!silverNFTUsers[msg.sender]) {
                IdentityNFT(silverNFT).mint(msg.sender);
                silverNFTUsers[msg.sender] = true;

                emit NFTMinted(msg.sender, silverNFT, Tier.Silver);
            }

            IdentityNFT(goldNFT).mint(msg.sender);
            goldNFTUsers[msg.sender] = true;

            emit NFTMinted(msg.sender, goldNFT, Tier.Gold);
        }

        else if (user.tier == Tier.Silver) {
            if (silverNFTUsers[msg.sender]) revert AlreadyMinted();

            IdentityNFT(silverNFT).mint(msg.sender);
            silverNFTUsers[msg.sender] = true;

            emit NFTMinted(msg.sender, silverNFT, Tier.Silver);
        }

        else {
            revert TierTooLow();
        }
    }

    function getUserInfo(address userAddr) external view returns ( uint256 xp, Tier tier, bool hasSilver, bool hasGold){
        User memory user = users[userAddr];

        return (
            user.xp,
            user.tier,
            silverNFTUsers[userAddr],
            goldNFTUsers[userAddr]
        );
    }

    function isValidator(address userAddr) external view returns (bool) {
        return hasRole(VALIDATOR, userAddr);
    }
}
