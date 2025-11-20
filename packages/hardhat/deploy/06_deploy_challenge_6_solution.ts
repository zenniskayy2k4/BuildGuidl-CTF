import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

const solveChallenge6: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;
  const signer = await hre.ethers.getSigner(deployer);

  console.log("🏁 Solving Challenge 6...");

  // Lấy contract challenge gốc
  const challenge6: Contract = await hre.ethers.getContract("Challenge6", deployer);

  // Deploy contract tấn công
  await deploy("Challenge6Solution", {
    from: deployer,
    args: [await challenge6.getAddress()],
    log: true,
  });

  // Kết nối với contract solution bằng signer
  const solutionContract: Contract = await hre.ethers.getContract("Challenge6Solution", signer);

  // Bắt đầu cuộc tấn công với GAS LIMIT được chỉ định
  console.log("Starting the attack with a specific gas limit...");

  // Con số gasLimit này được tìm ra qua thử và sai.
  // Đây là giới hạn cho toàn bộ giao dịch startAttack().
  const gasLimit = 230000;

  const attackTx = await solutionContract.startAttack({
    gasLimit: gasLimit,
  });

  await attackTx.wait();

  console.log("🎉 Challenge 6 solved successfully!");
};

export default solveChallenge6;
solveChallenge6.tags = ["solution6"];
