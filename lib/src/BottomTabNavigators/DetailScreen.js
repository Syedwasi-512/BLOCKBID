import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, FlatList } from 'react-native';

const DetailsScreen = ({ route, navigation }) => {
  const { item } = route.params; // Get the selected item from the route params
  //console.log(item.images); // This will help you see the data structure of images


  return (
    <View style={styles.container}>
      {/* Item Image */}
      <FlatList
       data={item.images} // The data (array of image URLs)
       renderItem={({ item: imageUrl }) => ( // Renaming 'item' to 'imageUrl' for clarity
         <Image source={{ uri: imageUrl }} style={styles.itemImage} />
       )}
       keyExtractor={(imageUrl, index) => index.toString()} // Using 'imageUrl' as the name for the keyExtractor
       horizontal
        showsHorizontalScrollIndicator={true}
        contentContainerStyle={styles.imageGallery}
      />
      
      {/* Item Name */}
      <Text style={styles.itemName}>{item.name}</Text>
      
      {/* Price and Time Remaining */}
      <View style={styles.priceTimeContainer}>
        <Text style={styles.priceText}>Highest Bid ${item.highestBid || item.price}</Text>
        <Text style={styles.timeText}>Time Left: {item.timeRemaining}</Text>
      </View>
      
      {/* Description */}
      <Text style={styles.description}>{item.description}</Text>

      {/* Seller Information */}
      <Text style={styles.seller}>Seller: {item.auctioneer}</Text>
      
      {/* Shipping Details */}
      <Text style={styles.shippingDetails}>Shipping Details: {item.shippingDetails}</Text>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
};

// Styles for the Details Screen
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8f8f8',
      },
      imageGallery: {
        marginBottom: 10,
      },
      itemImage: {
        width: 300, // Adjust width according to your design
        height: 300, // Adjust height according to your design
        borderRadius: 8,
        marginRight: 10, // Space between images
      },
      itemName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
      },
      priceTimeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
      },
      priceText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'green',
      },
      timeText: {
        fontSize: 16,
        color: 'gray',
      },
      description: {
        fontSize: 16,
        color: '#555',
        marginBottom: 15,
      },
      seller: {
        fontSize: 16,
        color: '#333',
        marginBottom: 10,
      },
      shippingDetails: {
        fontSize: 16,
        color: '#333',
        marginBottom: 20,
      },
      backButton: {
        backgroundColor: '#007BFF',
        paddingVertical: 10,
        borderRadius: 5,
        alignItems: 'center',
      },
      backButtonText: {
        color: '#fff',
        fontSize: 18,
      },
});

export default DetailsScreen;
