import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract, HDNodeWallet, Mnemonic, ethers } from "ethers";
import { HardhatNetworkHDAccountsConfig } from "hardhat/types";

const solveChallenge4: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();

  console.log("🏁 Solving Challenge 4...");

  // === TÁI TẠO LẠI VÍ CỦA MINTER ===
  console.log("1. Reconstructing the minter's wallet...");
  const hAccounts = hre.config.networks.hardhat.accounts as HardhatNetworkHDAccountsConfig;
  const derivationPath = "m/44'/60'/0'/0/12";
  const minterWallet = HDNodeWallet.fromMnemonic(Mnemonic.fromPhrase(hAccounts.mnemonic), derivationPath);
  console.log("🔑 Minter Address:", minterWallet.address);

  // === TÁI TẠO LẠI HASH THEO ĐÚNG CHUẨN ABI.ENCODE ===
  console.log("2. Reconstructing the hash using the correct ABI encoding...");

  // Bước 2a: Sử dụng AbiCoder để mô phỏng chính xác `abi.encode`
  const encodedMessage = ethers.AbiCoder.defaultAbiCoder().encode(
    ["string", "address"],
    ["BG CTF Challenge 4", deployer],
  );
  console.log("Correctly Encoded Message (64 bytes):", encodedMessage);

  // Hash chuỗi đã mã hóa đúng (để tạo ra `message` trong Solidity)
  const messageHash = ethers.keccak256(encodedMessage);
  console.log("Initial Message Hash:", messageHash);

  // Thêm prefix và hash lần nữa (để tạo ra `hash` trong Solidity)
  const finalHashToSign = ethers.hashMessage(ethers.getBytes(messageHash));
  console.log("Final Hash to Sign:", finalHashToSign);

  // === KÝ VÀO HASH CUỐI CÙNG ===
  console.log("3. Signing the final hash with the minter's private key...");
  const signatureObject = minterWallet.signingKey.sign(finalHashToSign);
  const signature = ethers.Signature.from(signatureObject).serialized;
  console.log("Signature:", signature);

  // === GỌI HÀM MINTFLAG ===
  console.log("4. Calling mintFlag() with the correct parameters...");
  const challenge4: Contract = await hre.ethers.getContract("Challenge4", deployer);
  const tx = await challenge4.mintFlag(minterWallet.address, signature);
  await tx.wait();

  console.log("🎉 Challenge 4 solved successfully!");
};

export default solveChallenge4;
solveChallenge4.tags = ["solution4"];
