import { ethers, upgrades } from "hardhat";
import { expect } from "chai";
import { MyMintableToken, AirDrop } from "../typechain";
import { MerkleTree } from "merkletreejs";
import keccak256 from "keccak256";

describe("AirDrop (UUPS)", function () {
  let deployer: any;
  let user1: any;
  let user2: any;
  let token: MyMintableToken;
  let airdrop: AirDrop;
  let merkleTree: MerkleTree;
  let merkleRoot: string;

  beforeEach(async function () {
    [deployer, user1, user2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("MyMintableToken");
    token = (await Token.deploy()) as MyMintableToken;
    await token.waitForDeployment();

    const whitelist = [
      { address: user1.address, amount: 100 },
      { address: user2.address, amount: 200 },
    ];

    const leaves = whitelist.map((x) => ethers.solidityPackedKeccak256(["address", "uint256"], [x.address, x.amount]));
    merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    merkleRoot = merkleTree.getHexRoot();

    const AirDrop = await ethers.getContractFactory("AirDrop");
    airdrop = (await upgrades.deployProxy(AirDrop, [await token.getAddress(), merkleRoot], {
      kind: "uups",
    })) as AirDrop;
    await airdrop.waitForDeployment();

    const MINTER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));
    await token.grantRole(MINTER_ROLE, await airdrop.getAddress());
  });

  describe("Deployment", function () {
    it("Should initialize correctly", async function () {
      expect(await airdrop.airdropActive()).to.be.true;
      expect(await airdrop.merkleRoot()).to.equal(merkleRoot);
      expect(await airdrop.token()).to.equal(await token.getAddress());
    });

    it("Should assign roles to deployer", async function () {
      const DEFAULT_ADMIN_ROLE = await airdrop.DEFAULT_ADMIN_ROLE();
      const ROOT_SETTER_ROLE = await airdrop.ROOT_SETTER_ROLE();
      const UPGRADER_ROLE = await airdrop.UPGRADER_ROLE();

      expect(await airdrop.hasRole(DEFAULT_ADMIN_ROLE, deployer.address)).to.be.true;
      expect(await airdrop.hasRole(ROOT_SETTER_ROLE, deployer.address)).to.be.true;
      expect(await airdrop.hasRole(UPGRADER_ROLE, deployer.address)).to.be.true;
    });
  });

  describe("Claiming", function () {
    it("Should allow valid user to claim tokens", async function () {
      const amount = 100;
      const leaf = ethers.solidityPackedKeccak256(["address", "uint256"], [user1.address, amount]);
      const proof = merkleTree.getHexProof(leaf);

      await expect(airdrop.connect(user1).claim(amount, proof))
        .to.emit(airdrop, "Claimed")
        .withArgs(user1.address, amount);

      expect(await token.balanceOf(user1.address)).to.equal(ethers.parseUnits(amount.toString(), 18));
      expect(await airdrop.hasClaimed(user1.address)).to.be.true;
    });

    it("Should revert with invalid proof", async function () {
      const amount = 999;
      const leaf = ethers.solidityPackedKeccak256(["address", "uint256"], [user1.address, amount]);
      const proof = merkleTree.getHexProof(leaf);

      await expect(airdrop.connect(user1).claim(amount, proof)).to.be.revertedWith("Invalid Merkle proof");
    });

    it("Should revert when claiming twice", async function () {
      const amount = 100;
      const leaf = ethers.solidityPackedKeccak256(["address", "uint256"], [user1.address, amount]);
      const proof = merkleTree.getHexProof(leaf);

      await airdrop.connect(user1).claim(amount, proof);
      await expect(airdrop.connect(user1).claim(amount, proof)).to.be.revertedWith("Already claimed");
    });

    it("Should revert if airdrop is inactive", async function () {
      await airdrop.connect(deployer).setAirdropActive(false);
      const amount = 100;
      const leaf = ethers.solidityPackedKeccak256(["address", "uint256"], [user1.address, amount]);
      const proof = merkleTree.getHexProof(leaf);

      await expect(airdrop.connect(user1).claim(amount, proof)).to.be.revertedWith("Airdrop not active");
    });
  });

  describe("Admin Controls", function () {
    it("Should allow admin to update merkle root", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("newRoot"));
      await expect(airdrop.connect(deployer).updateMerkleRoot(newRoot))
        .to.emit(airdrop, "MerkleRootUpdated")
        .withArgs(newRoot);
      expect(await airdrop.merkleRoot()).to.equal(newRoot);
    });

    it("Should revert if non-admin tries to update merkle root", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("fakeRoot"));
      await expect(airdrop.connect(user1).updateMerkleRoot(newRoot)).to.be.reverted;
    });

    it("Should allow admin to toggle airdrop status", async function () {
      await expect(airdrop.connect(deployer).setAirdropActive(false))
        .to.emit(airdrop, "AirdropStatusChanged")
        .withArgs(false);
      expect(await airdrop.airdropActive()).to.be.false;
    });
  });

  describe("Upgradeability", function () {
    it("Should allow UPGRADER_ROLE to upgrade contract", async function () {
      const AirDropV2 = await ethers.getContractFactory("AirDropV2");
      const upgraded = await upgrades.upgradeProxy(await airdrop.getAddress(), AirDropV2);

      expect(await upgraded.getVersion()).to.equal("V2");
    });

    it("Should revert if non-upgrader tries to upgrade", async function () {
      const AirDropV2 = await ethers.getContractFactory("AirDropV2");
      await expect(upgrades.upgradeProxy(await airdrop.getAddress(), AirDropV2.connect(user1))).to.be.reverted;
    });
  });
});
