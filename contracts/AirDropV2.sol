// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./AirDrop.sol";

contract AirDropV2 is AirDrop {
    function getVersion() external pure returns (string memory) {
        return "V2";
    }
}
