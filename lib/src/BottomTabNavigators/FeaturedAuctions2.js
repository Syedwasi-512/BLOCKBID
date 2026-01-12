import React from 'react';
import { View, Text, SafeAreaView, FlatList, StyleSheet, Image } from 'react-native';
import FeaturedAuction from '../BottomTabNavigators/auction'; // Import your FeaturedAuction component


const FeaturedAuctions2 = ({ route, navigation }) => {
  const { products } = route.params; // Get products from route params
  //       { <FeaturedAuction products={products} />}
  const renderProduct = ({ item }) => (
    <View style={styles.productBox}>
      <Image source={{ uri: item.images[0] }} style={styles.productImage} />
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productPrice}>{item.highestBid || item.price} Eth</Text>
    </View>
  );


  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
      <FlatList
            data={products}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.auctionList}
          />
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignContent: 'space-around'
  },
  categoryHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  auctionList: {
    paddingBottom: 20,
  },
  productBox: {
    alignItems: 'center',
    height: 250,
    width: 220,
    marginRight: 15,
  },
  productImage: {
    width: 180,
    height: 180,
    borderRadius: 8,
    marginBottom: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 14,
    color: 'green',
    textAlign: 'center',
  },
});

export default FeaturedAuctions2;
