import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys a challenge solution contract
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployChallengeSolution: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🏁 Solving Challenge 2...");

  await deploy("Challenge2Solution", {
    from: deployer,
    log: true,
    autoMine: true,
  });

  const challenge2 = await hre.deployments.get("Challenge2");
  const solutionContract: Contract = await hre.ethers.getContract("Challenge2Solution", deployer);

  console.log("Calling indirectCall() to solve the challenge...");
  try {
    const tx = await solutionContract.indirectCall(challenge2.address);
    await tx.wait();
    console.log("🎉 Challenge 2 solved successfully!");
  } catch (e) {
    console.error("🚨 Attack failed for Challenge 2:", e);
  }
};

export default deployChallengeSolution;

// Tags are useful if you have multiple deploy files and only want to run one of them.
// e.g. yarn deploy --tags solution2
deployChallengeSolution.tags = ["solution2"];
