import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract, ethers } from "ethers";

const solveChallenge9: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const signer = await hre.ethers.getSigner(deployer);

  console.log("🏁 Solving Challenge 9...");

  const challenge9: Contract = await hre.ethers.getContract("Challenge9", signer);
  const challengeAddress = await challenge9.getAddress();

  // === ĐỌC "PRIVATE" STORAGE ===
  console.log("1. Reading 'private' storage slots...");
  // `password` ở slot 1, `count` ở slot 2
  const originalPassword = await hre.ethers.provider.getStorage(challengeAddress, 1);
  const countHex = await hre.ethers.provider.getStorage(challengeAddress, 2);
  const count = BigInt(countHex);
  console.log(`   -> Original Password: ${originalPassword}`);
  console.log(`   -> Current Count: ${count}`);

  // === TÁI TẠO LOGIC BITWISE TRONG JAVASCRIPT ===
  console.log("2. Replicating the bitwise masking logic...");
  // Tính toán vị trí byte cần xóa (từ 0 đến 31)
  const byteIndexToZero = Number(count % 32n);
  console.log(`   -> Byte index to zero out: ${byteIndexToZero}`);

  // Chuyển hex string thành một mảng các bytes (Uint8Array)
  const passwordBytes = ethers.getBytes(originalPassword);

  // Xóa trắng byte tại vị trí đã tính
  passwordBytes[byteIndexToZero] = 0;

  // Chuyển mảng bytes đã sửa đổi trở lại hex string
  const craftedPassword = ethers.hexlify(passwordBytes);
  console.log(`   -> Crafted Password: ${craftedPassword}`);

  // === GỌI HÀM VỚI MẬT KHẨU ĐÃ CHẾ TẠO ===
  console.log("3. Calling mintFlag() with the crafted password...");
  const tx = await challenge9.mintFlag(craftedPassword);
  await tx.wait();

  console.log("🎉 Challenge 9 solved successfully!");
};

export default solveChallenge9;
solveChallenge9.tags = ["solution9"];
