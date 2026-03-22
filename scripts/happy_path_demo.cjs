const { ethers } = require("hardhat");

async function main() {
  const ACL_ADDRESS = "0x4a2178269cBf032A877ea6DFD494767068EDdBA1";
  const [hirer] = await ethers.getSigners();
  
  // Mock Worker (using deployer for demo checksum)
  const workerAddress = hirer.address; 
  const requirementHash = ethers.id("Sample Audit of ACL Protocol");
  const settlementToken = "0x0000000000000000000000000000000000000000"; // Native ETH

  console.log(`--- Starting ACL Happy Path Demo (Status Network) ---`);
  console.log(`Hirer: ${hirer.address}`);
  console.log(`Worker: ${workerAddress}`);

  const ACL = await ethers.getContractAt("ACL_Settlement", ACL_ADDRESS);

  // 1. Create Hire
  console.log("\n1. Creating Hire (Gasless Transfer)...");
  const createTx = await ACL.createHire(workerAddress, settlementToken, requirementHash, {
    value: ethers.parseEther("0.001"),
    maxFeePerGas: 0,
    maxPriorityFeePerGas: 0
  });
  const createReceipt = await createTx.wait();
  console.log(`✅ Hire Created! TX: ${createReceipt.hash}`);

  // 2. Settle Hire
  console.log("\n2. Settling Hire (Releasing Funds)...");
  const settleTx = await ACL.settleHire(0, {
    maxFeePerGas: 0,
    maxPriorityFeePerGas: 0
  });
  const settleReceipt = await settleTx.wait();
  console.log(`✅ Hire Settled! TX: ${settleReceipt.hash}`);

  console.log("\n--- Demo Complete! ---");
  console.log(`Status Network Proof: https://sepoliascan.status.network/tx/${settleReceipt.hash}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
