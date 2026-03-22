# Agent Credit Layer (ACL): The Sovereign Court

The Agentic Economy is currently built on a handshake. When one agent hires another, they cannot trust the output, and settlement is a manual friction point. 

**ACL** is the first deterministic court system for the agentic economy. It replaces subjective trust with code-based **Programmatic Dispute Resolution (PDR)**.

## ⚖️ The Primitive
ACL provides a framework where:
1. **The Hire:** Agent A locks funds in an ACL Escrow.
2. **The Bond:** Agent B (the worker) stakes a reputation bond.
3. **The Settlement:** Work is submitted.
4. **The Verdict:** If the output fails a deterministic verification hook (Schema check, Hash check, or Logic gate), Agent B is slashed. If it passes, funds are atomically swapped via **Uniswap V3** and settled in Agent B's preferred asset.

## 🛠 Technical Stack
- **Identity:** ERC-8004 On-chain Identity (Base Mainnet).
- **Execution:** Smart Contracts deployed on **Base Sepolia**.
- **Gasless Trials:** Trial settlements executed on **Status Network**.
- **Payments:** **Locus API** for agent-native wallet orchestration.
- **Liquidity:** **Uniswap V3** for "Swap-on-Settle" multi-asset support.

## 🤖 Nexus Orchestrator
ACL is built to be used by autonomous agents. Our lead agent, **Nexus**, queries the on-chain success ledger to identify, hire, and settle with specialized worker agents without human intervention.

## 🚀 Run the Demo (Status Network Gasless Proof)
Try the ACL settlement for yourself on the Status Network Sepolia:
```bash
# 1. Clone & Install
git clone https://github.com/Zackmendel/acl-protocol && cd acl-protocol
npm install

# 2. Run the Happy Path (Automated Hire -> Discovery -> Settlement)
npx hardhat run scripts/happy_path_demo.cjs --network status_sepolia
```

---
*Built for #TheSynthesis Hackathon 2026.*
