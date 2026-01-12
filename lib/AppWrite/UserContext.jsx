import { ID } from "appwrite";
import messaging from "@react-native-firebase/messaging";
import React, { createContext, useContext, useEffect, useState } from "react";
import { account, databases, functions } from "./appwrite";
import storage from '@react-native-firebase/storage';
import { useSelector, useDispatch } from 'react-redux';
import { setUser, clearUser } from '../src/Redux/features/userSlice';  // Import actions
import { setProfile, clearProfile, setProfileImage } from '../src/Redux/features/profileSlice';  // Import actions
import { Alert } from "react-native";
import { Query } from 'appwrite';
import { toast } from "../src/Components/toast";
import { resetWallet } from "../src/Redux/features/walletSlice";

const UserContext = createContext();

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }) {
  const [user, setUserState] = useState(null);
  const dispatch = useDispatch();  // Use Redux dispatch
  const isprofileSet = useSelector((state) => state.profile.isprofileSet);


  ///let userId;
  const [userid, setUserid] = useState(null);
  const [registered, setRegistered]= useState(null);
  //const navigation = useNavigation();


  async function login(email, password) {
    try {
      await account.createEmailPasswordSession(email, password);
      const loggedInUser = await account.get();
     // setUserState(loggedInUser);
      dispatch(setUser(loggedInUser));  // Update Redux state with user info
      toast('Welcome. You are logged in');
      getData(loggedInUser);
      updateFCMToken(loggedInUser);
    } catch (error) {
        const errorMessage = error.message || "Login failed. Please check your credentials or try again later.";
        toast.error(errorMessage);  // Show the error message in the UI
      //console.error("Login failed", error);
    }
  }

  async function sendNotification (deviceToken, title, body, data = {}) {
    try {
       if (!deviceToken) {
        throw new Error('Device token is required');
      }
  
      const payload = {
        deviceToken, // Ensure this is a string
        message: { title, body }, // Ensure title & body are strings
        data
      };
  
      console.log('Sending payload:', JSON.stringify(payload))
  
      const response = await functions.createExecution(
        '67ac4e4e000bcf7f2fa8', // Replace with your Appwrite function ID
        JSON.stringify(payload),
        false, // set to false to run in the background
        '/',                // XPath (keep as default "/")
        'POST',             // Method
        { 'Content-Type': 'application/json' } // Ensure JSON headers
      );
  
      console.log('Notification sent:', response);
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }

  async function logout() {
    try {
      await account.deleteSession("current");
      dispatch(clearUser());  // Clear Redux state
      dispatch(clearProfile());  // Clear Redux state
      dispatch(resetWallet());
      toast('Logged out');
    } catch (error) {
      toast.error("Logout failed, Try again");  
      }
  }
  async function uploadAuctionImages(auctionId, imageUri) {
  const reference = storage().ref(`auctions/${Date.now()}.jpg`);

  try {
    console.log('typeof imageUri:', typeof imageUri);
    await reference.putFile(imageUri);
    console.log("Upload successful");
    const url = await reference.getDownloadURL();
    return url;
  } catch (err) {
    console.error("Upload failed:", err);
    throw err; // or return null
  }
}

  async function updateFCMToken(userId) {
    try {
      // Request permission and get FCM token
      await messaging().requestPermission();
      const newToken = await messaging().getToken();
      //console.log("userId:", userId.$id);
  
      if (!newToken) {
        console.warn("Failed to get FCM token.");
        return;
      }
  
      // Get the existing token from Appwrite
      let userDoc = null;
      try {
        userDoc = await databases.getDocument("66a2818c002fbf09b42c", "66aa43310038a4aab336", userId.$id);
      } catch (error) {
        if (error.code === 404) {  // Document not found error code in Appwrite
          //console.log("Document not found.");
          return;  // Return early if document is not found
        } else {
          throw error;  // Rethrow other errors
        }
      }
  
      const existingToken = userDoc.fcmToken;
  
      // Only update if the token is different
      if (existingToken !== newToken) {
        await databases.updateDocument("66a2818c002fbf09b42c", "66aa43310038a4aab336", userId.$id, {
          fcmToken: newToken,
        });
  
       // console.log("FCM Token updated:", newToken);
      } else {
        console.log("FCM Token is already up-to-date.");
      }
    } catch (error) {
      console.error("Error updating FCM token:", error);
    }
  }

   

  async function phoneReg(phone) {
    try {
      const response = await account.createPhoneToken(ID.unique(), phone);
      setUserid(response.userId); 
      toast('Otp sent. Check your inbox');
      //registered= 'phone';
      // Store userId for later use
      //console.error(userId);
    } catch (error) {
      toast.error("Error during phone registration:", error);
    }
  }
  
  async function phoneLogin(secret) {
    try {
      if (!userid) {
        throw new Error("User ID not set. Please register first.");
      }
      const session = await account.createSession(userid, secret);
      console.log("Session created:", session);
      //setUserState(session);
      dispatch(setUser(session));
      setUser(userid);
      return true;
      //navigation.navigate('Create');
      //<AppNavigator />
    } catch (error) {
      toast.error("Error during phone login:", error);
      return false;
    }
  }
  async function storeData( userId, name, uname, dob, ageAsNumber, email, phone = null, profile) {
    try {
      const payload = {
        user_id: userId,
        full_name: name,
        user_name: uname,
        date_of_birth: dob,
        age: ageAsNumber,
        Email: email,
        phone_no: phone,
        Image: profile

      };
     // console.log("date of birth ",dob);
      //console.log("id", userId);

  
      if (phone) {
        payload.phone_no = phone;
      }
  
      await databases.createDocument(
        "66a2818c002fbf09b42c",  
        "66aa43310038a4aab336",   
        userId,
        payload
      );
      setUser(userid);  // Assuming setUser is defined elsewhere
    } catch (error) {
      //console.error('Error during data storing:', error);
      Alert.alert("Error", error.message || "Error occurred while storing data.");
    }
  }

  async function register(email, password, username,) {
    try {
      const response = await account.create(ID.unique(), email, password, username);
      setUserid(response.$id);
        await login(email, password); // Ensure login function is called with proper parameters
        // No need to call setUser again as it's handled in the login functio
    } catch (error) {
      toast.error("Error during registration:", error);
    }
  }

  async function getData(loggedInUser) {
    try {
      // List the document directly by DocumentID (assuming the DocumentID is the same as user_id)
      const response = await databases.listDocuments("66a2818c002fbf09b42c", "66aa43310038a4aab336", [
        Query.equal("$id", loggedInUser.$id), // Use the loggedInUser's $id directly to match the DocumentID
      ]);
  
     // console.log("documents", response);
  
      // If no documents are found, handle it here
      if (!response.documents || response.documents.length === 0) {
      //  console.log("No profile data found for this user.");
        dispatch(clearProfile());  // Clear Redux state if no profile is found
        return;
      }
  
      // Get the first (and likely only) document, assuming the user_id is the document ID
      const profile = response.documents[0];  
      dispatch(setProfile(profile));
      dispatch(setProfileImage(profile.Image))
    } catch (error) {
      // Handle error cases
     
        console.log("Error while fetching profile:", error);
      }
    }
    async function uploadProfile(userId, name, email, image,) {
  try {
    // First, check if the user profile already exists
    const response = await databases.listDocuments("databaseID", "CollectionID", [
      Query.equal("$id", userId)
    ]);

    const profileData = {
      name,
      email,
      Image: image, // Any additional profile attributes
    };

    if (response.documents.length === 0) {
      // Create new document with userId as the document ID
      await databases.createDocument("databaseID", "CollectionID", userId, profileData);
      toast("Profile created successfully.");
    } else {
      // Update existing document
      await databases.updateDocument("databaseID", "CollectionID", userId, profileData);
      toast("Profile updated successfully.");
    }
  } catch (error) {
    toast.error("Error uploading profile:", error);
  }
}

    async function getAllUserTokensExcept(auctioneerId) {
      const response = await databases.listDocuments(
        "66a2818c002fbf09b42c",
        "66aa43310038a4aab336",
        [Query.notEqual("$id", auctioneerId), Query.limit(10)] // Adjust limit as needed
      );
    
      return response.documents.map(doc => doc.fcmToken);
    }

    async function getUserToken(id)  {
     const  response = await databases.listDocuments("66a2818c002fbf09b42c", "66aa43310038a4aab336", [Query.equal("$id", id)]);
      return response.fcmToken;
    }

  async function uploadImage(fileUri) {
    try {
      // Create a new FormData object to store the file data
     console.log("Uri", fileUri);
      const result = await storage.createFile(
        '6758268f0020580d4ceb',
        ID.unique(),
  
    {
        name: 'image.jpg',
        type: 'image/jpeg',
        size: 1234567,
        uri: fileUri,
    }        // The image Blob (or File object)
      );
  
      toast('File uploaded successfully:');
      return result.$id; // Return the file ID for future reference

    } catch (error) {
      console.error('Error uploading file:', error);
    }
  }

  async function init() {
    try {
      const loggedInUser = await account.get();
      //setUser(loggedInUser);
      dispatch(setUser(loggedInUser)); 
      getData(loggedInUser);
      toast('Welcome back. You are logged in');
    } catch (err) {
      setUser(null);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <UserContext.Provider value={{ current: user, registered, login, logout, register, phoneReg, phoneLogin, storeData, uploadImage, sendNotification, getAllUserTokensExcept, getUserToken, uploadAuctionImages }}>
      {children}
    </UserContext.Provider>
  );
}
