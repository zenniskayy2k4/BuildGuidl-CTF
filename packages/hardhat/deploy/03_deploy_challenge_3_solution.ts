import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

/**
 * Deploys a challenge solution contract
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const solveChallenge3: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🏁 Solving Challenge 3...");

  const challenge3 = await hre.deployments.get("Challenge3");

  await deploy("Challenge3Solution", {
    from: deployer,
    args: [challenge3.address],
    log: true,
  });

  console.log("🎉 Challenge 3 solved successfully!");
};

export default solveChallenge3;

solveChallenge3.tags = ["solution3"];
