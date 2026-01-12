import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet } from "react-native";
import { useSelector } from "react-redux"; 
import { ethers } from 'ethers';
import initializeContract from '../Ehters/Ether'; // Import the contract initialization function

const MyAuctionsScreen = ({ navigation }) => {
  const account = useSelector((state) => state.wallet.account); // Get user wallet address from Redux
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let contractInstance; // Declare contract reference
    const fetchAuctions = async () => {
      if (!account) return;

      try {
        contractInstance = await initializeContract(account, false);
        console.log(account);

        // Fetch auction IDs associated with the account
        const userAuctions = await contractInstance.getUserAuctions(account);

        // Convert BigNumbers to readable auction IDs
        const auctionIds = userAuctions.map((auction) => auction.hex ? parseInt(auction.hex, 16) : auction.toString());
        console.log("Auction IDs:", auctionIds);
        
        // Fetch auction details using the auction IDs
        const auctionDetailsPromises = auctionIds.map(async (auctionId) => {
          const auctionDetails = await contractInstance.getAuctionDetails(auctionId);
            const bids = await contractInstance.getBidsForAuction(auctionId);
         if (bids.length === 0) {
    console.log("  No bids yet.");
        } else {
       bids.forEach((bid, i) => {
      console.log(`  Bid #${i + 1} — Bidder: ${bid.bidder}, Amount: ${ethers.utils.formatEther(bid.amount)} ETH`);
    });
  }
          return {
            auctionId,
            title: auctionDetails[1],
            description: auctionDetails[2],
            basePrice: auctionDetails[3].toString(),
            highestBid: auctionDetails[8].toString(),
            bids: Array.isArray(bids)
  ? bids.map((bid) => ({
      bidder: bid.bidder,
      amount: ethers.utils.formatEther(bid.amount),
    }))
  : [],
            ended: auctionDetails[9],
            isActive: auctionDetails[13],
          };
        });

        // Wait for all auction details to be fetched
        const auctionsDetails = await Promise.all(auctionDetailsPromises);

        // Set the fetched auction details in state
        setAuctions(auctionsDetails.filter(item => item !== undefined && item !== null));
        setAuctions(auctionsDetails);
      } catch (error) {
        console.error("Error fetching auctions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, [account]);

  // Show loading state while fetching data
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading Auctions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Auctions</Text>
      {auctions.length === 0 ? (
        <Text style={styles.noAuctions}>No auctions found.</Text>
      ) : (
        <FlatList
          data={auctions}
          keyExtractor={(item) => item.auctionId.toString()}
       renderItem={({ item }) => (
  <TouchableOpacity 
    style={styles.auctionCard} 
    onPress={() => navigation.navigate("AuctionDetails", { auctionId: item.auctionId })}
  >
    <Text style={styles.title}>Auction #{item.auctionId} — {item.title}</Text>
    <Text style={styles.detail}>Base Price: {item.basePrice} ETH</Text>
    <Text style={styles.detail}>Highest Bid: {item.highestBid} ETH</Text>
    <Text style={styles.status}>{item.isActive ? "Active" : "Inactive"}</Text>

    <Text style={styles.bidsTitle}>Bids:</Text>
    {item.bids && item.bids.length > 0 ? (
      item.bids.map((bid, index) => (
        <View key={index} style={styles.bidRow}>
          <Text style={styles.bidText}>#{index + 1}</Text>
          <Text style={styles.bidText}>Bidder: {bid.bidder?.slice(0, 6)}...{bid.bidder?.slice(-4)}</Text>
          <Text style={styles.bidText}>Amount: {bid.amount} ETH</Text>
        </View>
      ))
    ) : (
      <Text style={styles.noBids}>No bids yet</Text>
    )}
  </TouchableOpacity>
)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  noAuctions: {
    fontSize: 18,
    textAlign: "center",
    color: "#888",
    marginTop: 20,
  },
  auctionCard: {
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 10,
    borderRadius: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  detail: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  status: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
    paddingVertical: 5,
    textAlign: "center",
    borderRadius: 5,
    backgroundColor: "#2ecc71",
  },
  bidsTitle: {
  fontSize: 16,
  fontWeight: "bold",
  marginTop: 10,
  color: "#333",
},
bidRow: {
  marginTop: 5,
  backgroundColor: "#eef",
  padding: 8,
  borderRadius: 6,
},
bidText: {
  fontSize: 12,
  color: "#333",
},
noBids: {
  fontSize: 12,
  color: "#777",
  fontStyle: "italic",
},
});

export default MyAuctionsScreen;
