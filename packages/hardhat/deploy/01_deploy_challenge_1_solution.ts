import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

const solveChallenge1: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();

  console.log("Solving Challenge 1...");
  try {
    const challenge1: Contract = await hre.ethers.getContract("Challenge1", deployer);
    const registerTx = await challenge1.registerMe("The Solver");
    await registerTx.wait();
    console.log("Challenge 1 solved for deployer.");
  } catch (e) {
    console.error("Failed to solve Challenge 1:", e);
  }
};

export default solveChallenge1;
solveChallenge1.tags = ["solution1"];
