import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { ethers } from "ethers";

const solveChallenge8: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const signer = await hre.ethers.getSigner(deployer);

  console.log("🏁 Solving Challenge 8...");

  // Lấy địa chỉ của contract challenge đã được deploy từ bytecode
  const challenge8 = await hre.deployments.get("Challenge8");

  // === XÁC ĐỊNH FUNCTION SIGNATURE VÀ THAM SỐ TỪ DECOMPILER ===
  // Từ decompiler, ta biết function selector là 0x8fd628f0
  const functionSelector = "0x8fd628f0";
  // Tham số yêu cầu là chính địa chỉ của người gọi (deployer)
  const functionArgs = [deployer];

  // === TẠO CALLDATA THỦ CÔNG ===
  console.log("1. Crafting the calldata manually based on local bytecode analysis...");

  // Mã hóa tham số (địa chỉ) thành một word 32-byte
  const encodedArgs = ethers.AbiCoder.defaultAbiCoder().encode(["address"], functionArgs);

  // Ghép function selector (4 bytes) với tham số đã mã hóa (32 bytes)
  const calldata = ethers.concat([functionSelector, encodedArgs]);
  console.log("   -> Calldata:", calldata);

  // === GỬI GIAO DỊCH THÔ ===
  console.log("2. Sending the raw transaction to the unverified local contract...");
  const tx = await signer.sendTransaction({
    to: challenge8.address,
    data: calldata,
  });
  await tx.wait();

  console.log("🎉 Challenge 8 solved successfully!");
};

export default solveChallenge8;
solveChallenge8.tags = ["solution8"];
