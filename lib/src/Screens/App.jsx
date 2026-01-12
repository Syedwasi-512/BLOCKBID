import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useUser, UserProvider } from '../../AppWrite/UserContext';
import { Provider, useSelector } from 'react-redux';
import store from '../Redux/store/store';
import messaging from '@react-native-firebase/messaging';
import firebase from '@react-native-firebase/app';

import Logo from "../Components/Logo";
import Exstyles from '../style/Exstyles';
import SignupPage from "./SignUp";
import PhoneRegister from './phoneRegister';
import Welcome from "./Welcome";
//import Create from '../../../Create';
import SignIn from "./Login";
import Profile from '../BottomTabNavigators/Profile';
import BottomTab from '../BottomTabNavigators/bottomTabNavigation';
import Verification from '../../../EmailVerification';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyD_x5jb7T8zc7QGMvM1PwGeCoNeDp7US3Y",
  authDomain: "blockbid-d8243.firebaseapp.com",
  projectId: "blockbid-d8243",
  storageBucket: "blockbid-d8243.appspot.com",
  messagingSenderId: "262219573808",
  appId: "1:262219573808:android:1b88b02c4e06ccbf881bf5"
};

//  Initialize Firebase if not already initialized
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const userS = useSelector((state) => state.user.user); // Redux user state
  const [loading, setLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Welcome');

 useEffect(() => {
    const timer = setTimeout(() => {
      setInitialRoute(userS ? 'HomeP' : 'Welcome');
      setLoading(false);
    }, 1500); // 1.5-second delay

    return () => clearTimeout(timer); // Clear timeout on unmount
  }, [userS]);

  // Request Notification Permissions
  useEffect(() => {
    const requestUserPermission = async () => {
      const authStatus = await messaging().requestPermission();
      if (
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL
      ) {
        console.log('Push Notification Permission Granted');
      }
    };
    requestUserPermission();
  }, []);

  //  Handle Foreground Messages
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
     // console.log("Foreground Message Received:", remoteMessage);
      Alert.alert(remoteMessage.notification?.title, remoteMessage.notification?.body);
    });

    return unsubscribe; // Cleanup the listener when component unmounts
  }, []);

  // Handle Background Messages
  useEffect(() => {
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      //console.log(" Background Message Received:", remoteMessage);
    });
  }, []);

  if (loading) {
    return (
      <View style={Exstyles.container}>
        <Logo />
        <ActivityIndicator size="large" color="#FFFFFF" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="Welcome" component={Welcome} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={SignIn} options={{ headerShown: false }} />
        <Stack.Screen name="Signup" component={SignupPage} options={{ headerShown: false, headerTitleAlign: 'center' }} />
        <Stack.Screen name="EmailVerification" component={Verification} options={{ headerTitleAlign: 'center' }} />
        <Stack.Screen name="HomeP" component={BottomTab} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="phoneRegister" component={PhoneRegister} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App = () => (
  <Provider store={store}>
    <UserProvider>
      <AppNavigator />
    </UserProvider>
  </Provider>
);

export default App;
