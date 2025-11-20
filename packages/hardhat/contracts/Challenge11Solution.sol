// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

interface IChallenge11 {
    function mintFlag() external;
}

contract Challenge11Solution {
    IChallenge11 public immutable target;

    constructor(address _targetAddress) {
        target = IChallenge11(_targetAddress);
    }

    function attack() external {
        target.mintFlag();
    }
}