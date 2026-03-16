pragma solidity ^0.5.16;

contract Migrations {
  address public owner;
  uint public last_completed_migration;

  // Modifier to restrict access to only the owner
  modifier restricted() {
    require(msg.sender == owner, "Only the owner can perform this action");
    _;
  }

  // Constructor for setting the owner
  constructor() public {
    owner = msg.sender;
  }

  // Function to set the last completed migration step
  function setCompleted(uint completed) public restricted {
    last_completed_migration = completed;
  }

  // Upgrade the contract to a new address and update migration step
  function upgrade(address new_address) public restricted {
    Migrations upgraded = Migrations(new_address);
    upgraded.setCompleted(last_completed_migration);
  }
}
