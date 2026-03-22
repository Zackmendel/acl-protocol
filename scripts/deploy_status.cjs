const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Initializing GASLESS ACL Deployment on Status Network Sepolia...");

  // Status Network Sepolia Addresses (Verified from Docs/Blockscout)
  const swapRouterAddress = "0xE592427A0AEce92De3Edee1F18E0157C05861564"; 
  const wethAddress = "0x4200000000000000000000000000000000000006"; // Placeholder for L2 WETH

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with address:", deployer.address);

  const ACL = await ethers.getContractFactory("ACL_Settlement");
  
  console.log("Deploying ACL_Settlement (Gasless Mode)...");
  
  // Explicitly setting gas to 0 for Status Network Gasless Bounty
  const acl = await ACL.deploy(swapRouterAddress, wethAddress, {
    maxFeePerGas: 0,
    maxPriorityFeePerGas: 0,
    gasLimit: 3000000 // Ensure enough limit for the deployment
  });

  await acl.waitForDeployment();

  const deployedAddress = await acl.getAddress();
  console.log("✅ ACL_Settlement deployed to:", deployedAddress);
  console.log("🔗 View on Explorer: https://sepoliascan.status.network/address/" + deployedAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
