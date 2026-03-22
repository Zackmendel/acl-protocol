const { ethers } = require("ethers");

async function main() {
  const privateKey = "2847c242eb730faaed4853c6483250e254c32b453edd25a7063be2aacf99a0e6";
  const wallet = new ethers.Wallet(privateKey);
  console.log("Wallet Address:", wallet.address);

  const statusRpc = "https://public.sepolia.rpc.status.network";
  console.log("Checking Status Network Sepolia (RPC: " + statusRpc + ")");
  const provider = new ethers.JsonRpcProvider(statusRpc);
  
  try {
    const balance = await provider.getBalance(wallet.address);
    console.log("Status Network Sepolia Balance:", ethers.formatEther(balance), "ETH");
  } catch (e) {
    console.log("Could not fetch Status Network balance.");
  }

  const baseProvider = new ethers.JsonRpcProvider("https://sepolia.base.org");
  try {
    const baseBalance = await baseProvider.getBalance(wallet.address);
    console.log("Base Sepolia Balance:", ethers.formatEther(baseBalance), "ETH");
  } catch (e) {
    console.log("Could not fetch Base Sepolia balance.");
  }
}

main();
