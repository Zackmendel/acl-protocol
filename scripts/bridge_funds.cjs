const { ethers } = require("ethers");

async function main() {
  const privateKey = "2847c242eb730faaed4853c6483250e254c32b453edd25a7063be2aacf99a0e6";
  const bridgeAddress = "0x01b44C5Ea321f921D93476cf54Aa8460db17a548";
  
  const provider = new ethers.JsonRpcProvider("https://sepolia.base.org");
  const wallet = new ethers.Wallet(privateKey, provider);

  console.log("Wallet Address:", wallet.address);
  const balance = await provider.getBalance(wallet.address);
  console.log("Current Base Sepolia Balance:", ethers.formatEther(balance), "ETH");

  const halfBalance = balance / 2n; 
  console.log("Bridging amount (half):", ethers.formatEther(halfBalance), "ETH");

  const bridgeAbi = [
    "function depositETH(address _to, uint256 _amount, uint256 _minGasLimit, bytes _extraData) payable",
    "function sendMessage(address _target, uint256 _gasLimit, bytes _data) payable"
  ];

  const bridgeContract = new ethers.Contract(bridgeAddress, bridgeAbi, wallet);

  console.log("🚀 Initiating Bridge Transaction...");
  try {
    // On the L1 (Base Sepolia) bridge proxy, 'depositETH' is the standard Linea-compatible call.
    // Parameters: recipient, amount, gasLimit, extraData
    const tx = await bridgeContract.depositETH(wallet.address, halfBalance, 100000, "0x", {
      value: halfBalance
    });
    console.log("✅ Transaction Sent! Hash:", tx.hash);
    console.log("🔗 View on Base Sepolia Explorer: https://sepolia.etherscan.io/tx/" + tx.hash);
  } catch (e) {
    console.error("❌ Bridge failed:", e.message);
  }
}

main();
