import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { ethers } from "hardhat";
import fs from "fs";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  const rootPath = "./scripts/Merkle/root.json";
  const rootData = fs.readFileSync(rootPath, "utf8");
  const merkleRoot = JSON.parse(rootData).root;

  console.log(`\n=== Deploying AirDrop to ${hre.network.name} ===`);

  const token = await ethers.getContract("MyMintableToken", deployer);
  const tokenAddress = await token.getAddress();
  console.log(`Using MyMintableToken at: ${tokenAddress}`);

  const deployment = await deploy("AirDrop", {
    contract: "AirDrop",
    from: deployer,
    log: true,
    autoMine: true,
    skipIfAlreadyDeployed: true,
    proxy: {
      proxyContract: "UUPS",
      execute: {
        init: {
          methodName: "initialize",
          args: [tokenAddress, merkleRoot],
        },
      },
    },
  });
};
func.tags = ["AirDrop"];
export default func;
