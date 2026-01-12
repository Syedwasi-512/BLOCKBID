const BlockBid = artifacts.require("BlockBid");

contract("BlockBid", (accounts) => {
  let blockBid;
  const user = accounts[1]; // Example account for testing

  before(async () => {
    // Deploy the contract
    blockBid = await BlockBid.deployed();
  });

  it("should register a user successfully", async () => {
    const userId = "user123";
    const userName = "Test User";

    // Call registerUser
    await blockBid.registerUser(userName, userId, { from: user });

    // Check if the user is registered
    const registeredUser = await blockBid.users(user);
    assert.equal(registeredUser.name, userName, "User name does not match");
    assert.equal(registeredUser.userId, userId, "User ID does not match");
    assert.equal(registeredUser.accessLevel.toNumber(), 0, "Access level is not BasicUser");
  });

  it("should upgrade user to Auctioneer", async () => {
    // Call upgradeToAuctioneer
    await blockBid.upgradeToAuctioneer({ from: user });

    // Check the updated access level
    const updatedUser = await blockBid.users(user);
    assert.equal(updatedUser.accessLevel.toNumber(), 1, "User was not upgraded to Auctioneer");
  });
});
