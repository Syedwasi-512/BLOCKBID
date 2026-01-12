import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers'
import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { toast } from "../Components/toast";
import FeaturedAuction from './auction';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';  // Import useDispatch from Redux
import "react-native-get-random-values"
import initializeContract from '../Ehters/Ether';
import { useUser  } from "../../AppWrite/UserContext";


const HomePage =  ({ navigation,  route  }) => {
     const profileS = useSelector((state) => state.profile.profile);  // Access profile from Redux state
     //console.log("profile", profileS);
       const {sendNotification, getAllUserTokensExcept, getUserToken} = useUser();
  const isGuest = route.params?.isGuest || false;
     const userS = useSelector((state) => state.user.user);  // Access user from Redux state
     const userRole = useSelector((state) => state.user.role);  // Access user from Redux state
     const walletS = useSelector((state) => state.wallet);
     const account = walletS.account;
     const [auctionArray, setAuctionArray] = useState([]); // State to store auction data
    const dispatch = useDispatch();  // Use Redux dispatch
    const [showAllAuctions, setShowAllAuctions] = useState(false); // State to show all auctions
    const [searchQuery, setSearchQuery] = useState('');
   const [filteredAuctions, setFilteredAuctions] = useState([]);
  
  useEffect(() => {
    if (!userS && isGuest) {
           toast('You are Logged in as Guest..');
    }
    else if(!userS && isGuest)
    {
      navigation.navigate('Login');
      toast('Please Logged in or continue as Guest..');
    }

   
  }, [userS]);
  useEffect(() => {
    const interval = setInterval(() => {
      setAuctionArray((prevAuctions) =>
        prevAuctions.map((auction) => {
          const currentTime = Math.floor(Date.now() / 1000);
          //console.log("time ",auction.endTime);
          const timeRemaining = Math.max(0, auction.endTime - currentTime);
          return {
            ...auction,
            timeRemaining: calculateTimeRemaining(timeRemaining,auction.id),
          };
        })
      );
    }, 60000); // Update every 60 seconds
  
    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  

  

  useEffect(() => {
  let contractInstance; // Declare contract reference
  let listenerAdded = false; // Flag to prevent adding listeners multiple times

  const listenForNewAuctions = async () => {
    try {
      if (listenerAdded) return; // Avoid adding listeners if already added
      listenerAdded = true;

      contractInstance = await initializeContract(account, false);

      // AuctionCreated event
      contractInstance.on("AuctionCreated", async (auctionId, auctioneer, titlee) => {
        const user = await contractInstance.users(auctioneer);
        const auctioneerUserId = user.userId;
        console.log("auctioneer Id created", auctioneerUserId);

        await checkAuctions(); // Refresh the auction list dynamically

        const allUserTokens = await getAllUserTokensExcept(auctioneerUserId);
        const validTokens = allUserTokens.filter(token => typeof token === 'string' && token.trim() !== '');

        for (const token of validTokens) {
          await sendNotification(token, 'New Auction Available!', `Auction "${titlee}" just went live. Check it out and place your bid!`, {
            Title: titlee.toString()
          });
        }
      });

      // AuctionEnded event
      contractInstance.on("AuctionEnded", async (auctionId, winner, amount, auctioneer) => {
        console.log("Auction Ended:", auctionId.toString());
        console.log("auctioneer", auctioneer);

          const user = await contractInstance.users(auctioneer);
          const auctioneerUserId = user[1]; 
          const auctioneerToken = await getUserToken(auctioneerUserId);
        console.log("auctioneer token", auctioneerToken);

        if (amount != 0) { 
       const user = await contractInstance.users(winner);
       const winnerUserId = user[1];    
        const winnerToken = await getUserToken(winnerUserId);
          await sendNotification(winnerToken, 'Congratulations, You Won!', `You won the auction. We'll guide you through the next steps.`, {
            Title: auctionId.toString()
          });
        } else {
          await sendNotification(auctioneerToken, 'Auction Ended Without a Winner', `Your auction ended without meeting the reserve price.`, {
            Title: auctionId.toString()
          });
        }

        await checkAuctions(); // Remove ended auctions from list
      });

      // NewBid event
      contractInstance.on("NewBid", async (auctioneer, bidder, highestBid, previousBidder) => {
        const user1 =await contractInstance.users(auctioneer);
       const auctioneerId = user1[1];
        const user3 = await contractInstance.users(previousBidder);
        const pbidderId = user3[1];
        console.log("previous bidder ", previousBidder);

        const auctioneerToken = await getUserToken(auctioneerId);
        console.log("auctioneer token", auctioneerToken);

        await sendNotification(auctioneerToken, 'New Bid Received', `Someone just placed a new bid on your auction.`, {
          Title: "Bid placed"
        });

        await checkAuctions(); // Update auction prices dynamically
      const bidderToken = await getUserToken(pbidderId);
        await sendNotification(bidderToken, 'Out bid', `Someone just placed a bid higher than you on auction.`, {
          Title: "Bid placed"
        });

      });

    } catch (error) {
      console.log("Error listening for new auctions:", error);
    }
  };

  listenForNewAuctions();

  return () => {
    // Cleanup event listeners on component unmount
    if (contractInstance) {
      contractInstance.removeAllListeners("AuctionCreated");
      contractInstance.removeAllListeners("AuctionEnded");
      contractInstance.removeAllListeners("NewBid");
    }
  };
}, []);


  const products = [
    {
      id: 1,
      images: [
        'https://img.freepik.com/free-photo/fashion-trendy-blue-sneaker-grass-field_1357-194.jpg?t=st=1735115427~exp=1735119027~hmac=582e66a58471b7884e47a4d5aa5bf4df7ab8bd6fc3ba65a415bbe17d297e70a4&w=360',
        'https://img.freepik.com/free-photo/closeup-shot-big-wooden-outdoor-chess-figures-with-blurred-background_181624-17305.jpg?t=st=1735115991~exp=1735119591~hmac=a2d841d79688f9578bf028c4ba78be38ff6822787d4d2ee713790986bcfa707c&w=900'
      ],

      name: 'Jazba Cricket Shoes',
      price: '2.0',
       highestBid: 0,
       timeRemaining: '3h 3m',
       description: 'A classic vintage watch in pristine condition.',
       seller: 'John Doe',
       shippingDetails: 'Ships worldwide'
    },
    {
      id: 2,
      images:[ 'https://img.freepik.com/free-photo/closeup-shot-big-wooden-outdoor-chess-figures-with-blurred-background_181624-17305.jpg?t=st=1735115991~exp=1735119591~hmac=a2d841d79688f9578bf028c4ba78be38ff6822787d4d2ee713790986bcfa707c&w=900'],
      name: 'Vintage Wooden Chess Pieces',
      price: '8.0',
      highestBid: 0,
      description: 'chess for auction',
      timeRemaining: '2h 15m',
    },
    {
      id: 3,
      images:[ 'https://img.freepik.com/free-photo/fashion-trendy-blue-sneaker-grass-field_1357-194.jpg?t=st=1735115427~exp=1735119027~hmac=582e66a58471b7884e47a4d5aa5bf4df7ab8bd6fc3ba65a415bbe17d297e70a4&w=360'] ,
      name: 'Product 3',
      price: '2.0',
      highestBid: 0,
      description: 'Dummy Product on list',
      timeRemaining: '1h 10m',
    },

    // ... other products
  ];
  //console.log('Products List:', products);



  const calculateTimeRemaining = async (timeRemainingInSeconds, id) => {
    // If the auction time has ended (timeRemainingInSeconds <= 0), end the auction on the blockchain
    if (timeRemainingInSeconds <= 0) {
      try {
        const contract = await initializeContract(account, false);
        const tx = await contract.endAuction(id);  // End the auction on the blockchain
  
        console.log("Ending auction:", tx);
        return "Ended";  // Return 'Ended' once the auction is successfully ended
      } catch (error) {
        console.log("Error ending auction:", error);
       // return "Error ending auction";  // Return error if the transaction fails
      }
    }
    
    // Calculate hours and minutes remaining
    const hours = Math.floor(timeRemainingInSeconds / 3600);  // 1 hour = 3600 seconds
    const minutes = Math.floor((timeRemainingInSeconds % 3600) / 60);  // Remaining seconds to minutes
  
    return `${hours}h ${minutes}m`;  // Return time remaining in human-readable format
  };


  const categories = [
    { name: 'Electronics', icon: 'tv' },
    { name: 'Furniture', icon: 'weekend' },
    { name: 'Sports', icon: 'sports-soccer' },
    { name: 'Vehicles', icon: 'directions-car' },
    { name: 'Fashion', icon: 'style' },
    { name: 'Fruits', icon: 'local-grocery-store' }
  ];


  const getAuctions = async (auctionIds) => {
    try {
      const contract = await initializeContract(account, false);
      const auctionDetailsArray = [];
  
      for (const auctionId of auctionIds) {
        const auctionDetails = await contract.getAuctionDetails(auctionId);
        const endTime = parseInt(auctionDetails[7].toString(), 10);
        //console.log("End time",endTime);
        //console.log("remaining time", endTime - Math.floor(Date.now() / 1000));
  
        // Calculate time remaining asynchronously (time is already in UTC)
        const timeRemaining = await calculateTimeRemaining(
          Math.max(0, endTime - Math.floor(Date.now() / 1000)), auctionId
        );
  
        const auctionInfo = {
          auctioneer: auctionDetails[0],
          id: auctionId,
          images: auctionDetails[5] || "", // First image URL
          name: auctionDetails[1], // Title
          description: auctionDetails[2],
          price: Number(ethers.utils.formatEther(auctionDetails[3])).toFixed(2),
          highestBid: Number(ethers.utils.formatEther(auctionDetails[8])).toFixed(2),
          endTime,
          timeRemaining,  // Time remaining is now correctly calculated and displayed in local time
        };

       //const date1 = new Date(endTime * 1000);
      //  const formattedDate1 = date1.toLocaleString();
       // console.log("Formatted Date 1:", formattedDate1);

  
        auctionDetailsArray.push(auctionInfo);
      }
  
      // Update state with new auctions
      setAuctionArray(auctionDetailsArray);
  
    } catch (error) {
      console.log("Error getting auctions:", error);
    }
  };
  
  const checkAuctions = async () => {
    try {
      const contract = await initializeContract(account, false);
      const tx = await contract.getAllActiveAuctionIds();
      const auctionIds = tx.map(id => id.toNumber());  // Get active auction IDs

      // If there are no active auctions, set the state with default products
      if (auctionIds.length < 1) {
        setAuctionArray(products);  // Assuming `products` is the default state
      } else {
        await getAuctions(auctionIds);  // Fetch auctions details if there are active auctions
      }
    } catch (error) {
      console.log("Error getting active auctions:", error);
    }
  };

 const filterAuctions = (text) => {
  const input = text?.toString().trim() || '';  // Clean the input
  setSearchQuery(input);  // Update the search query state

  if (input === '') {
    setFilteredAuctions([]);  // Reset the filtered auctions if input is empty
    return;
  }

  const lowercased = input.toLowerCase();  // Convert input to lowercase to handle case-insensitive matching

  // Filter auctions based on the search query
  const results = auctionArray.filter(auction =>
    auction.name.toLowerCase().includes(lowercased) || // Filter by auction name
    auction.description.toLowerCase().includes(lowercased) // Filter by auction description (optional)
  );

  // Update the filtered auctions state
  setFilteredAuctions(results);

  // If results exist, update the auction array to show only the filtered auctions
  if (results.length > 0) {
    setAuctionArray(results);
  } else {
    console.log("No search matches");
  }
};

  // Call checkAuctions() on component mount to load active auctions
  useEffect(() => {
    checkAuctions();
  }, []);

  const handleBackPress = () => {
    setShowAllAuctions(false);
  };

  // Render header function
  const renderHeader = () => (
    <>
      <View style={{ backgroundColor: '#000050', borderRadius: 8, borderTopLeftRadius: 0, borderTopRightRadius: 0, padding: 8 }}>
        <View style={styles.header}>
          <View style={styles.welcomeContainer}>
            
               {userS ? ( // Check if userS exists before rendering
            <>
                  <Text style={styles.welcomeText}>Hi, {profileS?.full_name || userS.name }!</Text>  
                    <Text style={styles.profileName}>{userRole}</Text>
             </>
              ) : (
                <>
                   <Text style={styles.welcomeText}>Guest_10112</Text> 
                    <Text style={styles.profileName}>Basic User</Text>
              </>

        )}
          </View>
          <View style={styles.rightIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('Auctions')} >
              <Icon name="bell" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#aaa" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search categories or Product"
            placeholderTextColor="#aaa"
            value={searchQuery}
            onChangeText={(text) => {
            setSearchQuery(text);
  }}
          />
          <TouchableOpacity style={{
              backgroundColor: '#6B5BFF',
              padding: 10,
              borderRadius: 8,
              alignItems: 'center',
              marginBottom:0 ,
    }}
    onPress={() => filterAuctions(searchQuery)}
  >
    <Text style={{ color: '#fff' }}>Search</Text>
  </TouchableOpacity>
        </View>
      </View>

      {/* Category Heading */}
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryHeading}>Categories</Text>
      </View>

      {/* Category List */}
      <FlatList
        data={categories}
        keyExtractor={(item) => item.name}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryList}
        contentContainerStyle={styles.categoryListContent}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.categoryItem}>
            <View style={styles.iconContainer}>
              <MaterialIcons name={item.icon} size={40} color="#fff" style={styles.icon} />
              <Text style={styles.categoryText}>{item.name}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </>
  );

  // Render auctions section
  const renderAuctions = () => (
    <>
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryHeading}>Featured Auctions</Text>
        {!showAllAuctions ? (
          <TouchableOpacity onPress={() => navigation.navigate('FeaturedAuctions2', {products})} >
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleBackPress}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Featured Auctions Content */}
       {/* Featured Auctions Content */}
       <View style={{ flex: 1 }}>
        {/* Conditionally render FeaturedAuction only after auctionArray is populated */}
        {auctionArray.length > 0 ? (
          <FeaturedAuction products={auctionArray} navigation={navigation} />
        ) : (
          <Text>Loading...</Text> // Show a loading message or spinner
        )}
      </View>
    </>
  );

  return (
    <FlatList
      data={[{ key: 'header' }, { key: 'auctions' }]} // Dummy data for FlatList sections
      renderItem={({ item }) => {
        if (item.key === 'header') return renderHeader();
        if (item.key === 'auctions') return renderAuctions();
      }}
      keyExtractor={(item) => item.key}
      contentContainerStyle={styles.container}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeContainer: {
    flexDirection: 'column',
  },
  welcomeText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileName: {
    color: '#fff',
    fontSize: 16,
  },
  rightIcons: {
    flexDirection: 'row',
    gap: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    margin: 20,
    elevation: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    padding: 10,
    color: '#000',
  },
  microphoneIcon: {
    marginLeft: 10,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  categoryHeading: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllText: {
    marginTop: 5,
    fontSize: 14,
    color: '#007BFF',
  },
  backText: {
    marginTop: 5,
    fontSize: 14,
    color: '#FF6347',
  },
  categoryList: {
    marginVertical: 10,
    marginTop: 15,
  },
  categoryListContent: {
    paddingLeft: 20,
  },
  categoryItem: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 5,
  },
  icon: {
    backgroundColor: '#007BFF',
    borderRadius: 20,
    padding: 10,
  },
  categoryText: {
    color: '#000',
    fontWeight: '500',
    fontSize: 12,
    marginTop: 6,
  },
});

export default HomePage;
