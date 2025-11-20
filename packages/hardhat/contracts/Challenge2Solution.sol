// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;
// import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

// Uncomment this line to use console.log
// import "hardhat/console.sol";

contract Challenge2Solution {
  constructor() {}

  function indirectCall(address target) public {
    ITarget(target).justCallMe();
  }
}

interface ITarget {
  function justCallMe() external;
}