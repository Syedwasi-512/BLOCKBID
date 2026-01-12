import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from 'react-native-vector-icons/Ionicons';
import More from './more';
import Profile from './Profile';
import WalletDetails from './Wallet';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FeaturedAuctions2 from './FeaturedAuctions2';
import { useSelector } from 'react-redux';
import HomePage from './homeTab';
import DetailsScreen from "./DetailScreen";
import MyPlugin from './createAuction';
import MyAuctionsScreen from "./UserAuctions";

//import { MetaMaskProvider } from '@metamask/sdk-react';



const Stack = createNativeStackNavigator();
const HomeStack = () => (
    <Stack.Navigator initialRouteName={HomePage}>
      <Stack.Screen name="HomePage" component={HomePage} options={{ headerShown: false }} />
      <Stack.Screen name="FeaturedAuctions2" component={FeaturedAuctions2} options={{ title: 'Featured Auctions' }} />
      <Stack.Screen name= "Details" component={DetailsScreen} options={{ title: 'Item Details' }} />
      <Stack.Screen name= "Auctions" component={MyAuctionsScreen} options={{ title: 'My Auctions' }} />
    </Stack.Navigator>
  );

const Tab = createBottomTabNavigator();

const BottomTab = () => {

         const userS = useSelector((state) => state.user.user);  // Access user from Redux state
    
    return (
            <Tab.Navigator
            initialRouteName="Home" // Set Home as the initial route
                screenOptions={({ route }) => ({
                    tabBarIcon: ({ focused, color, size }) => {
                        let iconName;
                        const iconSize = route.name === 'Create Bid' ? size * 1.5 : size; // Increase size for Create Bid

                        if (route.name === 'Home') {
                            iconName = focused ? 'home' : 'home-outline';
                        } else if (route.name === 'My Wallet') {
                            // Set the wallet icon using Ionicons
                            iconName = focused ? 'wallet' : 'wallet-outline'; 
                        } else if (route.name === 'Start Auction') {
                            iconName = focused ? 'create' : 'add-circle-outline'; 
                        } else if (route.name === 'Notification') {
                            iconName = focused ? 'notifications' : 'notifications-outline';
                        } else if (route.name === 'Profile') {
                            iconName = focused ? 'person' : 'person-outline';
                        } else if (route.name === 'More') {
                            iconName = focused ? 'menu' : 'menu-outline';
                        }

                        return <Ionicons name={iconName} size={iconSize} color={color} />;
                    },
                    tabBarActiveTintColor: 'white',
                    tabBarInactiveTintColor: 'white',
                    tabBarStyle: { backgroundColor: '#000050', height: 60, borderWidth: 1, paddingBottom:5, width: '90%', alignSelf: 'center', borderRadius: 20, marginBottom: 5 },
                    headerShown: false,
                   // tabBarLabel: '',
                    tabBarIconStyle: {
                        alignSelf: 'center',
                        marginTop: 6, // to add margin
                    },
                })}
            >
              <Tab.Screen name="Home" component={HomeStack} />

                {userS && (
             <>
                <Tab.Screen name="My Wallet" component={WalletDetails} />
                <Tab.Screen name="Start Auction" component={MyPlugin} />
                <Tab.Screen name="Profile" component={Profile} />
                <Tab.Screen name="More" component={More} />
                </>
                )}
            </Tab.Navigator>
    );
};

export default BottomTab;
