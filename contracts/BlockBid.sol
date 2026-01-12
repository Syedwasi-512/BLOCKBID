// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

contract BlockBid {
    enum AccessLevel {BasicUser, Auctioneer, Bidder}

    struct User {
        string name;
        string userId;
        AccessLevel accessLevel;
        bool isVerified;
        uint reputation;
    }

    struct Auction {
        address auctioneer;
        string title;
        string description;
        uint basePrice;
        uint minBidIncrement;
        string[] imageUrls;
        uint startTime;
        uint endTime;
        uint highestBid;
        address highestBidder;
        bool ended;
        bool reserveMet;
        uint reservePrice;
        bool isActive;
        uint categoryId;
    }

    struct Bid {
        address bidder;
        uint amount;
    }

    address payable public escrow;
    uint public auctionCounter = 0;

    mapping(address => User) public users;
    mapping(string => address) public userIdToAddress;
    mapping(uint => Auction) public auctions;
    mapping(uint => Bid[]) public bids;
    mapping(address => uint[]) public userAuctions;
    mapping(address => uint[]) public userTransactions;

    event AuctionCreated(uint auctionId, address auctioneer, string title);
    event NewBid(address auctioneer, address bidder, uint amount, address previousBidder);
    event AuctionEnded(uint auctionId, address winner, uint amount, address auctioneer);
    event UserRegistered(address user, string userId);
    event UserRoleUpdated(address user, AccessLevel newRole);
    event AuctionCancelled(uint auctionId, address auctioneer);
    event AuctionFailed(uint auctionId, address auctioneer);


    modifier onlyAuctioneer(uint _auctionId) {
        require(auctions[_auctionId].auctioneer == msg.sender, "Only the auctioneer can modify this.");
        _;
    }

    modifier onlyDuringAuction(uint _auctionId) {
      require(auctions[_auctionId].isActive, "Auction is not active.");        _;
    }

    modifier onlyBeforeAuctionStart(uint _auctionId) {
        require(block.timestamp < auctions[_auctionId].startTime, "Cannot modify after auction start.");
        _;
    }

    modifier onlyBidder() {
        require(users[msg.sender].accessLevel == AccessLevel.Bidder, "You must be a bidder.");
        _;
    }

    modifier onlyVerifiedAuctioneer() {
        require(users[msg.sender].accessLevel == AccessLevel.Auctioneer, "You must be an auctioneer.");
        _;
    }

    modifier sufficientFunds(uint _amount) {
        require(msg.sender.balance >= _amount, "Insufficient funds.");
        _;
    }

    modifier cannotBidOnOwnAuction(uint _auctionId) {
        require(msg.sender != auctions[_auctionId].auctioneer, "Auctioneer cannot bid on their own auction.");
        _;
    }

    modifier onlyRegisteredUser() {
        require(bytes(users[msg.sender].userId).length > 0, "User not registered.");
        _;
    }

    modifier onlyEscrow() {
        require(msg.sender == escrow, "Only escrow account can perform this action.");
        _;
    }

    constructor() {
        escrow = payable(msg.sender);
    }

    // Register a user
    function registerUser(string memory _name, string memory _userId) public {
        users[msg.sender] = User(_name, _userId, AccessLevel.BasicUser, false, 0);
        userIdToAddress[_userId] = msg.sender;
        emit UserRegistered(msg.sender, _userId);
    }

    function removeUser() public {
        require(bytes(users[msg.sender].userId).length > 0, "User not registered.");
        delete userIdToAddress[users[msg.sender].userId];
        delete users[msg.sender];
    }

    // Retrieve all active auctions
    function getAllActiveAuctionIds() public view returns (uint[] memory) {
    uint activeCount = 0;

    // First loop: Count active auctions
    for (uint i = 0; i < auctionCounter; i++) {
        if (auctions[i].isActive) {
            activeCount++;
        }
    }

    // Create an array to store active auction IDs
    uint[] memory activeAuctionIds = new uint[](activeCount);
    uint index = 0;

    // Second loop: Collect active auction IDs
    for (uint i = 0; i < auctionCounter; i++) {
        if (auctions[i].isActive) {
            activeAuctionIds[index] = i;
            index++;
        }
    }

    return activeAuctionIds;
}

    // Retrieve details of a specific auction
    function getAuctionDetails(uint _auctionId) public view returns (
        address auctioneer,
        string memory title,
        string memory description,
        uint basePrice,
        uint minBidIncrement,
        string[] memory imageUrls,
        uint startTime,
        uint endTime,
        uint highestBid,
        address highestBidder,
        bool ended,
        bool reserveMet,
        uint reservePrice,
        bool isActive
    ) {
        Auction storage auction = auctions[_auctionId];
        return (
            auction.auctioneer,
            auction.title,
            auction.description,
            auction.basePrice,
            auction.minBidIncrement,
            auction.imageUrls,
            auction.startTime,
            auction.endTime,
            auction.highestBid,
            auction.highestBidder,
            auction.ended,
            auction.reserveMet,
            auction.reservePrice,
            auction.isActive
        );
    }

    // Retrieve all bids and their accounts for a specific auction
    function getBidsForAuction(uint _auctionId) public view returns (Bid[] memory) {
        return bids[_auctionId];
    }

    // Create auction
    function createAuction(
        string memory _title,
        string memory _description,
        uint _basePrice,
        uint _minBidIncrement,
        uint _reservePrice,
        uint _startTime,
        uint _endTime,
        string[] memory _imageUrls,
        uint _categoryId
    ) public onlyVerifiedAuctioneer {
        require(bytes(_title).length > 0 && bytes(_title).length <= 20, "Invalid title length.");
        require(bytes(_description).length > 0 && bytes(_description).length <= 50, "Invalid description length.");
        require(_startTime >= block.timestamp, "Start time must be in the future.");
        require(_endTime > _startTime, "End time must be after start time.");

        uint auctionId = auctionCounter++;

        auctions[auctionId] = Auction({
            auctioneer: msg.sender,
            title: _title,
            description: _description,
            basePrice: _basePrice,
            minBidIncrement: _minBidIncrement,
            startTime: _startTime,
            endTime: _endTime,
            highestBid: 0,
            highestBidder: address(0),
            ended: false,
            reserveMet: false,
            reservePrice: _reservePrice,
            isActive: true,
            imageUrls: _imageUrls,
            categoryId: _categoryId
        });
        userAuctions[msg.sender].push(auctionId);
        emit AuctionCreated(auctionId, msg.sender, _title);
    }

     function checkUserRegistration(string memory _userId) public view returns (string memory, AccessLevel, address) {
        address userAddress = userIdToAddress[_userId];
        require(userAddress != address(0), "User not registered.");

        User memory user = users[userAddress];
        return (user.name, user.accessLevel, userAddress);
    }

    // Upgrade user to Auctioneer
    function upgradeToAuctioneer() public  {
        require(users[msg.sender].accessLevel == AccessLevel.BasicUser || users[msg.sender].accessLevel == AccessLevel.Bidder, "Already upgraded to Auctioneer.");
        users[msg.sender].accessLevel = AccessLevel.Auctioneer;
        emit UserRoleUpdated(msg.sender, AccessLevel.Auctioneer);
    }

    // Upgrade user to Bidder
    function upgradeToBidder() public onlyRegisteredUser {
        require(users[msg.sender].accessLevel == AccessLevel.BasicUser || users[msg.sender].accessLevel == AccessLevel.Auctioneer, "Already upgraded to Bidder.");
        users[msg.sender].accessLevel = AccessLevel.Bidder;
        emit UserRoleUpdated(msg.sender, AccessLevel.Bidder);
    }

   function placeBid(uint _auctionId) public payable onlyBidder onlyDuringAuction(_auctionId) {
    Auction storage auction = auctions[_auctionId];

    require(msg.value >= auction.basePrice && msg.value >= auction.highestBid + auction.minBidIncrement, "Bid not high enough.");
    require(auction.isActive, "Auction is not active.");

    // Refund the previous highest bidder
    address previous= auction.highestBidder;
    if (auction.highestBidder != address(0)) {
        (bool refundSuccess, ) = payable(auction.highestBidder).call{value: auction.highestBid}("");
        require(refundSuccess, "Refund to previous bidder failed.");
    }

    // New highest bid is stored in contract (not yet sent to escrow)
    auction.highestBid = msg.value;
    auction.highestBidder = msg.sender;

    bids[_auctionId].push(Bid(msg.sender, msg.value));
    userTransactions[msg.sender].push(_auctionId);

    if (msg.value >= auction.reservePrice) {
        auction.reserveMet = true;
    }

    emit NewBid(auction.auctioneer , msg.sender, msg.value, previous);
}

    // End auction
    function endAuction(uint _auctionId) public {
    Auction storage auction = auctions[_auctionId];

    require(!auction.ended, "Auction already ended.");
    require(auction.isActive, "Auction is not active.");

    auction.ended = true;
    auction.isActive = false;
    if (auction.highestBidder == address(0)) {
    emit AuctionFailed(_auctionId, auction.auctioneer);
   }


    // Transfer highest bid amount to escrow now
    if (auction.highestBidder != address(0)) {
        (bool success, ) = escrow.call{value: auction.highestBid}("");
        require(success, "Transfer to escrow failed.");
    }

    emit AuctionEnded(_auctionId, auction.highestBidder, auction.highestBid, auction.auctioneer);
}

    function getUserAuctions(address _user) public view returns (uint[] memory) {
        return userAuctions[_user];
    }

    function getUserTransactions(address _user) public view returns (uint[] memory) {
        return userTransactions[_user];
    }


    // Cancel auction
    function cancelAuction(uint _auctionId) public onlyAuctioneer(_auctionId) onlyBeforeAuctionStart(_auctionId) {
        Auction storage auction = auctions[_auctionId];
        auction.isActive = false;
        emit AuctionCancelled(_auctionId, msg.sender);
    }

    // Fallback functions
    receive() external payable {}
    fallback() external payable {}
}
