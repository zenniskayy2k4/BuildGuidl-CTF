import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract, ethers } from "ethers";

const solveChallenge11: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const signer = await hre.ethers.getSigner(deployer);

  console.log("🏁 Solving Challenge 11...");

  // === TÍNH TOÁN GIÁ TRỊ BITMASK MỤC TIÊU ===
  console.log("1. Calculating target bitmask from deployer's address...");
  const originLastByte = parseInt(deployer.slice(-2), 16);
  const targetMaskedValue = originLastByte & 0x15;
  console.log(`   -> Deployer's last byte: 0x${originLastByte.toString(16)}`);
  console.log(`   -> Target masked value: 0x${targetMaskedValue.toString(16)}`);

  // === TÌM KIẾM NONCE ===
  console.log("2. Brute-forcing to find a suitable nonce...");
  let goldenNonce = -1;
  const initialNonce = await signer.getNonce();

  for (let i = 0; i < 1000; i++) {
    const currentNonce = initialNonce + i;
    const predictedAddress = ethers.getCreateAddress({ from: deployer, nonce: currentNonce });
    const senderLastByte = parseInt(predictedAddress.slice(-2), 16);
    const senderMaskedValue = senderLastByte & 0x15;

    if (senderMaskedValue === targetMaskedValue) {
      goldenNonce = currentNonce;
      console.log(`   -> ✨ Golden Nonce Found: ${goldenNonce}`);
      console.log(`   -> Predicted Address: ${predictedAddress}`);
      break;
    }
  }

  if (goldenNonce === -1) {
    throw new Error("Could not find a suitable nonce within 1000 tries.");
  }

  // === BURN NONCE ĐỂ ĐẠT ĐẾN NONCE VÀNG ===
  const noncesToBurn = goldenNonce - (await signer.getNonce());
  if (noncesToBurn > 0) {
    console.log(`3. Burning ${noncesToBurn} nonces to reach the target...`);
    for (let i = 0; i < noncesToBurn; i++) {
      // Gửi giao dịch trống đến chính mình
      await signer.sendTransaction({ to: deployer, value: 0 });
    }
  } else {
    console.log("3. Already at the correct nonce.");
  }

  // === DEPLOY VÀ TẤN CÔNG ===
  console.log("4. Deploying the solution contract at the golden nonce...");
  const challenge11: Contract = await hre.ethers.getContract("Challenge11", signer);
  await hre.deployments.deploy("Challenge11Solution", {
    from: deployer,
    args: [await challenge11.getAddress()],
    log: true,
  });

  const solutionContract: Contract = await hre.ethers.getContract("Challenge11Solution", signer);
  console.log("5. Calling attack() from the newly deployed contract...");
  const attackTx = await solutionContract.attack();
  await attackTx.wait();

  console.log("🎉 Challenge 11 solved successfully!");
};

export default solveChallenge11;
solveChallenge11.tags = ["solution11"];
