const { ethers } = require("ethers");

async function main() {
  const privateKey = "2847c242eb730faaed4853c6483250e254c32b453edd25a7063be2aacf99a0e6";
  const wallet = new ethers.Wallet(privateKey);
  console.log("Wallet Address:", wallet.address);

  const statusRpc = "https://public.sepolia.rpc.status.network";
  const provider = new ethers.JsonRpcProvider(statusRpc);
  
  try {
    // 1. Check Karma-aware Gas Price
    const feeData = await provider.getFeeData();
    console.log("\n--- Karma-Aware Fee Data ---");
    console.log("Max Fee Per Gas:", ethers.formatUnits(feeData.maxFeePerGas || 0n, "gwei"), "gwei");
    console.log("Max Priority Fee Per Gas:", ethers.formatUnits(feeData.maxPriorityFeePerGas || 0n, "gwei"), "gwei");
    console.log("Gas Price:", ethers.formatUnits(feeData.gasPrice || 0n, "gwei"), "gwei");

    // 2. Try linea_estimateGas via raw call (Status Network specific)
    console.log("\n--- Testing linea_estimateGas ---");
    const estimate = await provider.send("linea_estimateGas", [{
        from: wallet.address,
        to: "0x0000000000000000000000000000000000000000", // Dummy
        value: "0x0"
    }]);
    console.log("Linea Estimate Output:", JSON.stringify(estimate, null, 2));

  } catch (e) {
    console.log("Error probing RPC:", e.message);
  }
}

main();
