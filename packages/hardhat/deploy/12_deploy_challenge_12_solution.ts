import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract, ethers } from "ethers";
import { RLP } from "@ethereumjs/rlp";

const solveChallenge12: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const signer = await hre.ethers.getSigner(deployer);
  const provider = hre.ethers.provider;

  console.log("🏁 Solving Challenge 12...");

  const challenge12: Contract = await hre.ethers.getContract("Challenge12", signer);

  // === GỌI PREMINTFLAG ===
  const preMintTx = await challenge12.preMintFlag();
  const preMintReceipt = await preMintTx.wait();
  const preMintBlockNumber = preMintReceipt.blockNumber;
  console.log(`1. Registered at block: ${preMintBlockNumber}`);

  // === ĐÀO BLOCK ===
  const futureBlocks = 2;
  const targetBlockNumber = preMintBlockNumber + futureBlocks;
  console.log(`2. Mining blocks to reach target: ${targetBlockNumber}`);
  for (let i = 0; i < futureBlocks; i++) {
    await provider.send("evm_mine", []);
  }

  // === LẤY DỮ LIỆU BLOCK THÔ VÀ TÁI TẠO HEADER ===
  console.log("3. Fetching RAW block data and reconstructing the header...");

  const rawBlock = await provider.send("eth_getBlockByNumber", [ethers.toQuantity(targetBlockNumber), false]);

  if (!rawBlock) {
    throw new Error(`Could not fetch raw block ${targetBlockNumber}`);
  }

  // Hàm trợ giúp để xử lý các giá trị null/undefined/0x0
  const formatField = (value: any): string => {
    // RLP encoding of 0 is an empty buffer, which is '0x' in hex.
    if (value === null || value === undefined || value === "0x0" || value === 0 || value === 0n) {
      return "0x";
    }
    // Ensure it's a hex string with even length
    let hexStr = typeof value === "string" ? value : `0x${value.toString(16)}`;
    // Pad with leading zero if odd length (after '0x')
    if (hexStr.startsWith("0x") && (hexStr.length - 2) % 2 !== 0) {
      hexStr = "0x0" + hexStr.slice(2);
    }
    return ethers.hexlify(hexStr);
  };

  // Tái tạo lại chính xác cấu trúc header.
  // Chú ý quan trọng: Sau The Merge, trường `difficulty` được thay thế bằng `prevRandao`,
  // giá trị này được lấy từ `rawBlock.mixHash`.
  const blockHeader = [
    rawBlock.parentHash,
    rawBlock.sha3Uncles,
    rawBlock.miner,
    rawBlock.stateRoot,
    rawBlock.transactionsRoot,
    rawBlock.receiptsRoot,
    rawBlock.logsBloom,
    formatField(rawBlock.difficulty),
    formatField(rawBlock.number),
    formatField(rawBlock.gasLimit),
    formatField(rawBlock.gasUsed),
    formatField(rawBlock.timestamp),
    rawBlock.extraData,
    rawBlock.mixHash,
    rawBlock.nonce,
    formatField(rawBlock.baseFeePerGas),
    rawBlock.withdrawalsRoot,
    formatField(rawBlock.blobGasUsed),
    formatField(rawBlock.excessBlobGas),
    rawBlock.parentBeaconBlockRoot,
  ].filter(v => v !== undefined && v !== null); // Lọc các trường không tồn tại hoặc null

  const encoded = RLP.encode(blockHeader);
  const rlpEncodedHeader = ethers.hexlify(encoded);

  const computedHash = ethers.keccak256(rlpEncodedHeader);
  console.log(`   -> Computed Hash: ${computedHash}`);
  console.log(`   -> Actual Hash:   ${rawBlock.hash}`);
  if (computedHash === rawBlock.hash) {
    console.log("   -> ✅ Hash matches! This is the correct RLP encoding.");
  } else {
    console.error("🔥 Hash mismatch!");
  }

  // === GỌI MINTFLAG ===
  console.log("4. Calling mintFlag() with the RLP-encoded header...");
  const mintTx = await challenge12.mintFlag(rlpEncodedHeader);
  await mintTx.wait();

  console.log("🎉 Challenge 12 solved successfully!");
};

export default solveChallenge12;
solveChallenge12.tags = ["solution12"];
