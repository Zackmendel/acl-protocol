// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@uniswap/v3-periphery/contracts/interfaces/ISwapRouter.sol";

/**
 * @title ACL_Settlement
 * @dev The Sovereign Court for A2A transactions.
 * Implements Swap-on-Settle via Uniswap V3.
 */
contract ACL_Settlement is ReentrancyGuard {
    enum Status { Pending, Completed, Disputed, Resolved }

    struct Hire {
        address hirer;
        address worker;
        uint256 amount;
        address settlementToken; // Token worker wants to receive
        bytes32 requirementHash;
        Status status;
    }

    ISwapRouter public immutable swapRouter;
    address public constant WETH = 0x4200000000000000000000000000000000000006; // Base Sepolia WETH

    mapping(uint256 => Hire) public hires;
    uint256 public nextHireId;

    event HireCreated(uint256 indexed hireId, address hirer, address worker, uint256 amount);
    event SettlementReleased(uint256 indexed hireId, address worker, uint256 amount, address token);

    constructor(ISwapRouter _swapRouter) {
        swapRouter = _swapRouter;
    }

    /**
     * @dev Create hire with specific settlement token preference.
     */
    function createHire(address _worker, address _settlementToken, bytes32 _requirementHash) external payable {
        require(msg.value > 0, "Funding required");
        hires[nextHireId] = Hire({
            hirer: msg.sender,
            worker: _worker,
            amount: msg.value,
            settlementToken: _settlementToken,
            requirementHash: _requirementHash,
            status: Status.Pending
        });
        emit HireCreated(nextHireId, msg.sender, _worker, msg.value);
        nextHireId++;
    }

    /**
     * @dev Settles the hire. If settlementToken != ETH, performs Uniswap swap.
     */
    function settleHire(uint256 _hireId) external nonReentrant {
        Hire storage hire = hires[_hireId];
        require(hire.status == Status.Pending, "Not pending");
        require(msg.sender == hire.hirer, "Unauthorized");

        hire.status = Status.Completed;

        if (hire.settlementToken == address(0)) {
            // Settle in Native ETH
            payable(hire.worker).transfer(hire.amount);
            emit SettlementReleased(_hireId, hire.worker, hire.amount, address(0));
        } else {
            // Swap ETH to Target Token via Uniswap V3
            ISwapRouter.ExactInputSingleParams memory params = ISwapRouter.ExactInputSingleParams({
                tokenIn: WETH,
                tokenOut: hire.settlementToken,
                fee: 3000,
                recipient: hire.worker,
                deadline: block.timestamp,
                amountIn: hire.amount,
                amountOutMinimum: 0, // In production, use an oracle/price feed
                sqrtPriceLimitX96: 0
            });

            swapRouter.exactInputSingle{value: hire.amount}(params);
            emit SettlementReleased(_hireId, hire.worker, hire.amount, hire.settlementToken);
        }
    }
}
