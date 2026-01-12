import React, { useState } from 'react';
import { ethers } from "ethers";
import { useSelector, useDispatch } from 'react-redux';
import initializeContract from '../Ehters/Ether';
import { useNavigation } from "@react-navigation/native";
import { View, Text, Image, StyleSheet, TouchableOpacity, FlatList, Alert, Modal, TextInput, Button } from 'react-native';
import { minusBalance } from '../Redux/features/walletSlice';

const FeaturedAuction = ({ products, navigation }) => {
  const [loading, setLoading] = useState(false); // State to manage loading status
  const [modalVisible, setModalVisible] = useState(false); // State to toggle modal
    const walletS = useSelector((state) => state.wallet);
       const account = walletS.account;
  const [bidAmount, setBidAmount] = useState(''); // State to hold the bid amount
  const [selectedAuctionId, setSelectedAuctionId] = useState(2); // Store the auction ID being bid on
    const dispatch = useDispatch();
  
    //  const navigation = useNavigation();
  


  // Function to place a bid
  const placeBid = async () => {
    try {
      if (!bidAmount || isNaN(bidAmount) || parseFloat(bidAmount) <= 0) {
        Alert.alert('Invalid Input', 'Please enter a valid bid amount greater than 0.');
        return;
      }

      setLoading(true); // Start loading
      const contract = await initializeContract(account,false); // Initialize the contract
            console.log(selectedAuctionId);
      const tx = await contract.placeBid(selectedAuctionId, { value: ethers.utils.parseEther(bidAmount) }); // Convert bidAmount to Wei
      //dispatch(minusBalance(bidAmount));
      await tx.wait(); // Wait for the transaction to be mined

      Alert.alert('Success', 'Your bid has been placed successfully!');
    } catch (error) {
      console.error('Error placing bid:', error);
    //  console.log('Error placing bid:', selectedAuctionId);
      Alert.alert('Error', 'Failed bid. Please upgrade to bidder and try again.');
    } finally {
      setLoading(false); // Stop loading
      setModalVisible(false); // Close modal
      setBidAmount(''); // Reset bid amount
    }
  };

  const renderProduct = ({ item }) => (
    <View style={styles.productBox}>
      <Image source={{ uri: item.images[0] }} style={styles.productImage} />
      <View style={styles.productDetails}>
        <TouchableOpacity onPress={() => navigation.navigate('Details', { item })}>
        <Text style={styles.nameText}>{item.name}</Text>
        </TouchableOpacity>
        
        <View style={styles.priceAndTimeRow}>
        {
            item.highestBid != 0
            ?
            <Text style={styles.priceText}>{item.highestBid} Eth</Text>
            : <Text style={styles.priceText}>{item.price} Eth</Text>
          }
          <Text style={styles.timeText}>Time Left: {item.timeRemaining}</Text>
        </View>
        <TouchableOpacity
          style={styles.bidButton}
          onPress={() => {
            setSelectedAuctionId(item.id); // Set the selected auction ID
            setModalVisible(true); // Open the modal for bid input
          }}
          disabled={loading} // Disable button while loading
        >
          <Text style={styles.bidButtonText}>{loading ? 'Placing...' : 'Bid Now'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()} // Ensure the key is a string
        horizontal
        contentContainerStyle={styles.container}
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled={true}
        decelerationRate="fast"
      />

      {/* Modal for Bid Input */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Place Your Bid</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter bid amount (in ETH)"
              keyboardType="numeric"
              value={bidAmount}
              onChangeText={(text) => setBidAmount(text)}
            />
            <View style={styles.modalButtons}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} color="#d9534f" />
              <Button title="Place Bid" onPress={placeBid} disabled={loading} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  productBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 10,
    elevation: 3,
    width: 250, // Adjust the width of each product box
  },
  productImage: {
    width: '100%',
    height: 180, // Large image height
    borderRadius: 10,
    marginBottom: 10,
  },
  productDetails: {
    alignItems: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 10,
    textDecorationLine: 'underline',
  },
  priceAndTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
    marginBottom: 10,
    marginTop: 10,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  timeText: {
    fontSize: 14,
    color: '#555',
  },
  bidButton: {
    backgroundColor: '#d9534f',
    paddingVertical: 8,
    paddingHorizontal: 40,
    borderRadius: 5,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  bidButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    width: '100%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default FeaturedAuction;
