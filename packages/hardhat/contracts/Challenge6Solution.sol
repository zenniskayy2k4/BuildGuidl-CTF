// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

interface IChallenge6 {
    function count() external view returns (uint256);
    function mintFlag(uint256 code) external;
}

contract Challenge6Solution {
    IChallenge6 public immutable target;

    constructor(address _targetAddress) {
        target = IChallenge6(_targetAddress);
    }

    function name() external pure returns (string memory) {
        return "BG CTF Challenge 6 Solution";
    }

    function startAttack() external {
        uint256 currentCount = target.count();
        uint256 correctCode = currentCount << 8;
        
        target.mintFlag(correctCode);
    }
}