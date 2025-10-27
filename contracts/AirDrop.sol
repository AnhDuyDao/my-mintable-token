// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import { AccessControlUpgradeable } from "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import { MerkleProof } from "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import { Initializable } from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import { UUPSUpgradeable } from "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import { MyMintableToken } from "./MyMintableToken.sol";

contract AirDrop is Initializable, AccessControlUpgradeable, UUPSUpgradeable {
    using MerkleProof for bytes32[];

    bytes32 public constant ROOT_SETTER_ROLE = keccak256("ROOT_SETTER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    MyMintableToken public token;
    bytes32 public merkleRoot;
    bool public airdropActive;

    mapping(address => bool) public hasClaimed;

    event Claimed(address indexed user, uint256 amount);
    event AirdropStatusChanged(bool active);
    event MerkleRootUpdated(bytes32 newRoot);

    function initialize(address _token, bytes32 _merkleRoot) public initializer {
        require(_token != address(0), "Invalid token address");
        require(_merkleRoot != bytes32(0), "Airdrop: invalid merkle root");

         __AccessControl_init();
        __UUPSUpgradeable_init();

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ROOT_SETTER_ROLE, msg.sender);
        _grantRole(UPGRADER_ROLE, msg.sender);

        token = MyMintableToken(_token);
        merkleRoot = _merkleRoot;
        airdropActive = true;
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyRole(UPGRADER_ROLE) {
    }

    function setAirdropActive(bool _status) external onlyRole(DEFAULT_ADMIN_ROLE) {
        airdropActive = _status;
        emit AirdropStatusChanged(_status);
    }

    function updateMerkleRoot(bytes32 _newRoot) external onlyRole(ROOT_SETTER_ROLE) {
        merkleRoot = _newRoot;
        emit MerkleRootUpdated(_newRoot);
    }

    function claim(uint256 amount,bytes32[] calldata merkleProof) external {
        require(airdropActive, "Airdrop not active");
        require(!hasClaimed[msg.sender], "Already claimed");
         require(merkleRoot != bytes32(0), "Merkle root not set");

        // Verify Merkle proof
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender, amount));
        bool valid = MerkleProof.verify(merkleProof, merkleRoot, leaf);
        require(valid, "Invalid Merkle proof");

        hasClaimed[msg.sender] = true;
        token.mint(msg.sender, amount);

        emit Claimed(msg.sender, amount);
    }
    // Reserve storage for future upgrades
    uint256[50] private __gap;
}
