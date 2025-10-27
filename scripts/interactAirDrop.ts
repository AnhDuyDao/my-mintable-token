import { ethers } from "hardhat";
import { AirDrop, MyMintableToken } from "../typechain";
import { generateMerkleTree } from "../scripts/generateMerkleTree";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account: ", deployer.address);

  const airdrop: AirDrop = await ethers.getContract("AirDrop");
  const token: MyMintableToken = await ethers.getContract("MyMintableToken");

  const airdropAddress = await airdrop.getAddress();
  const tokenAddress = await token.getAddress();

  console.log("Airdrop contract:", airdropAddress);
  console.log("Token contract:", tokenAddress);

  const MINTER_ROLE = await token.MINTER_ROLE();
  const hasRole = await token.hasRole(MINTER_ROLE, airdropAddress);
  if (!hasRole) {
    console.log("Granting MINTER_ROLE for AirDrop...");
    await token.grantMinterRole(airdropAddress);
    console.log("MINTER_ROLE granted.");
  } else {
    console.log("AirDrop already has MINTER_ROLE.");
  }

  const { tree, whitelist, hashLeaf } = generateMerkleTree();

  const newRoot = tree.getHexRoot();

  console.log("Setting new Merkle root...");
  const updateMerkleRootTx = await airdrop.updateMerkleRoot(newRoot);
  await updateMerkleRootTx.wait();
  console.log("Merkle root has been set to:", newRoot);

  console.log("\nTesting claim flow...");
  const claimer = whitelist[1];

  const leaf = hashLeaf(claimer.address, claimer.amount);
  const proof = tree.getHexProof(leaf);

  console.log(`Attempting to claim for: ${claimer.address}`);
  console.log(`Amount: ${claimer.amount}`);
  console.log(`Proof: ${JSON.stringify(proof)}`);

  const user1 = await ethers.getSigner(claimer.address);

  const blanceBefore = await token.balanceOf(user1.address);
  console.log(`Balance before claim: ${ethers.formatEther(blanceBefore)} MVT`);

  const claimTx = await airdrop.connect(user1).claim(claimer.amount, proof);
  await claimTx.wait();
  console.log("Airdrop claimed successfully.");

  const blanceAfter = await token.balanceOf(user1.address);
  console.log(`Balance after claim: ${ethers.formatEther(blanceAfter)} MVT`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
