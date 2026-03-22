import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("ACL_Settlement", function () {
  it("Should create a hire and settle it", async function () {
    const [owner, worker] = await ethers.getSigners();
    
    // Mock SwapRouter address for local test (not testing Uniswap here yet)
    const MockSwapRouter = await ethers.getContractFactory("ACL_Settlement");
    const acl = await MockSwapRouter.deploy("0xE592427A0AEce92De3Edee1F18E0157C05861564"); // Uniswap Router Address

    const requirementHash = ethers.id("test-requirement");
    const amount = ethers.parseEther("1.0");

    // Create Hire
    await acl.createHire(worker.address, ethers.ZeroAddress, requirementHash, { value: amount });
    const hire = await acl.hires(0);
    
    expect(hire.hirer).to.equal(owner.address);
    expect(hire.worker).to.equal(worker.address);
    expect(hire.amount).to.equal(amount);

    // Settle Hire (Native ETH path)
    const initialBalance = await ethers.provider.getBalance(worker.address);
    await acl.settleHire(0);
    const finalBalance = await ethers.provider.getBalance(worker.address);

    expect(finalBalance - initialBalance).to.equal(amount);
    
    const updatedHire = await acl.hires(0);
    expect(updatedHire.status).to.equal(1); // Status.Completed
  });
});
