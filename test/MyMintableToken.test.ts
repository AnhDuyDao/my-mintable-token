import { expect } from "chai";
import { ethers } from "hardhat";
import { MyMintableToken } from "../typechain";

describe("MyMintableToken", function () {
  let token: MyMintableToken;
  let owner: any;
  let addr1: any;
  let addr2: any;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("MyMintableToken");
    token = await Token.connect(owner).deploy();
    await token.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      const name = await token.name();
      const symbol = await token.symbol();

      expect(name).to.equal("MyMintableToken");
      expect(symbol).to.equal("MMT");
    });

    it("Should assign DEFAULT_ADMIN_ROLE and MINTER_ROLE to deployer", async function () {
      const DEFAULT_ADMIN_ROLE = await token.DEFAULT_ADMIN_ROLE();
      const MINTER_ROLE = await token.MINTER_ROLE();

      expect(await token.hasRole(DEFAULT_ADMIN_ROLE, owner.address)).to.be.true;
      expect(await token.hasRole(MINTER_ROLE, owner.address)).to.be.true;
    });
  });

  describe("Minting", function () {
    it("Should allow minter to mint tokens", async function () {
      const amount = 100;

      await token.connect(owner).mint(addr1.address, amount);

      const balance = await token.balanceOf(addr1.address);
      expect(balance).to.equal(ethers.parseUnits("100", 18));
    });

    it("Should revert if non-minter tries to mint", async function () {
      const amount = 50;
      const MINTER_ROLE = await token.MINTER_ROLE();

      await expect(token.connect(addr1).mint(addr2.address, amount))
        .to.be.revertedWithCustomError(token, "AccessControlUnauthorizedAccount")
        .withArgs(addr1.address, MINTER_ROLE);
    });
  });

  describe("Burning", function () {
    it("Should allow user to burn their own tokens", async function () {
      await token.connect(owner).mint(addr1.address, 100);
      const tokenWithAddr1 = token.connect(addr1);

      await tokenWithAddr1.burn(ethers.parseUnits("50", 18));

      const balance = await token.balanceOf(addr1.address);
      expect(balance).to.equal(ethers.parseUnits("50", 18));
    });

    it("Should allow admin to burn from another address", async function () {
      await token.connect(owner).mint(addr1.address, 200);

      await token.connect(owner).burnFrom(addr1.address, ethers.parseUnits("100", 18));

      const balance = await token.balanceOf(addr1.address);
      expect(balance).to.equal(ethers.parseUnits("100", 18));
    });

    it("Should revert burnFrom if non-admin calls", async function () {
      await token.connect(owner).mint(addr1.address, 200);
      const DEFAULT_ADMIN_ROLE = await token.DEFAULT_ADMIN_ROLE();

      await expect(token.connect(addr1).burnFrom(addr1.address, ethers.parseUnits("50", 18)))
        .to.be.revertedWithCustomError(token, "AccessControlUnauthorizedAccount")
        .withArgs(addr1.address, DEFAULT_ADMIN_ROLE);
    });
  });

  describe("Role Management", function () {
    it("Should allow admin to grant MINTER_ROLE", async function () {
      const MINTER_ROLE = await token.MINTER_ROLE();

      await token.connect(owner).grantMinterRole(addr1.address);
      expect(await token.hasRole(MINTER_ROLE, addr1.address)).to.be.true;
    });

    it("Should allow admin to revoke MINTER_ROLE", async function () {
      const MINTER_ROLE = await token.MINTER_ROLE();

      await token.connect(owner).grantMinterRole(addr1.address);
      expect(await token.hasRole(MINTER_ROLE, addr1.address)).to.be.true;

      await token.connect(owner).revokeMinterRole(addr1.address);
      expect(await token.hasRole(MINTER_ROLE, addr1.address)).to.be.false;
    });

    it("Should revert if non-admin tries to grant MINTER_ROLE", async function () {
      const DEFAULT_ADMIN_ROLE = await token.DEFAULT_ADMIN_ROLE();
      const MINTER_ROLE = await token.MINTER_ROLE();

      await expect(token.connect(addr1).grantMinterRole(addr2.address))
        .to.be.revertedWithCustomError(token, "AccessControlUnauthorizedAccount")
        .withArgs(addr1.address, DEFAULT_ADMIN_ROLE);
    });
  });
});
