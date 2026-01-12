import React, { useState } from 'react';
import { View, Image, TouchableOpacity, StyleSheet,Platform, PermissionsAndroid, Alert} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons'; // Import the icon
//import { PermissionsAndroid } from 'react-native';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useUser } from '../../AppWrite/UserContext';

import Icon1 from 'react-native-vector-icons/MaterialIcons';
// Function to request camera permission
const requestPermissions = async () => {
  try {

    
    // Check if camera permission is already granted
    const cameraGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
    
    // Check if storage permission is already granted
    const storageGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE);

    if (!cameraGranted) {
      // If camera permission is not granted, request it
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "Camera Permission",
          message: "App needs access to your camera",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Camera permission is required to upload a profile picture.');
        return false;
      }
    }

    if (!storageGranted) {
      // If storage permission is not granted, request it
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        {
          title: "Storage Permission",
          message: "App needs access to your storage to select photos",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Storage permission is required to upload a profile picture.');
        return false;
      }
    }

    // If both permissions are granted
    return true;

  } catch (err) {
    console.warn(err);
    return false;
  }
};

const ProfilePicture = ({ containerSize = containerSize , marginTop, onImageUploaded}) => {  // Default size is 160, you can adjust it
 // const { current: user, logout } = useUser();
     const CLOUD_NAME = 'dkimv7eoy';
    const UPLOAD_PRESET = 'blockbid_preset';
      const imageUrl = useSelector((state) => state.profile.image); // Access user from Redux state
  const [imageUri, setImageUri] = useState(imageUrl || '');
  const { uploadAuctionImages } = useUser();
  console.log("image uri from redux", imageUrl);
  
  


  // Function to open the image picker
  const selectImage = async () => {
    // Check for permissions (required for Android)
    const hasPermission = Platform.OS === 'android' ? await requestPermissions() : true;
  
    if (hasPermission) {
      const options = {
        mediaType: 'photo', // Only allow photos
        quality: 0.8,         // Set image quality to 100%
      };
  
      // Launch the image picker
      launchImageLibrary(options, async (response) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorCode);
        } else if (response.assets?.[0]?.uri) {
          const uri = response.assets[0].uri;
          setImageUri(uri);
          console.log('Selected Image URI: ', uri);
  
          try {
            // Call the uploadImage function with the selected URI
           // const downloadURL = await uploadAuctionImages(0,uri);
           const formData = new FormData();
      formData.append('file', {
        uri: uri,
        type: 'image/jpeg',
        name: 'upload.jpg',
      });
              formData.append('upload_preset', UPLOAD_PRESET);
     
           const cloudinaryURL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

             const response = await axios.post(cloudinaryURL, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

            const uploadedImageUrl = response.data.secure_url;
            console.log('Uploaded Image URL:', uploadedImageUrl);
            if (onImageUploaded) {
              onImageUploaded(uploadedImageUrl);
            }

    
           // console.log('Image available at:', downloadURL);     
           } 
            catch (error) {
            console.error('Error uploading image:', error);
          }
        }
      });
    }
  };

  return (
    <View style={[styles.container, {marginTop}]}>
      <TouchableOpacity 
        onPress={selectImage} 
        style={[styles.imageContainer, { width: containerSize, height: containerSize, borderRadius: containerSize / 2 }]}
      >
        {imageUri ? (
          <Image 
            source={{ uri: imageUri }} 
            style={[styles.image, { width: containerSize, height: containerSize, borderRadius: containerSize / 2 }]} 
          />
        ) : (
          <Icon1 name="account-circle" size={containerSize * 0.4}  color="#888" />
        )}

        {/* Camera icon, positioned slightly outside the profile image */}
        <View style={[styles.cameraIcon, { bottom: -containerSize * 0.03, right: -containerSize * 0.0 }]}>
          <Icon name="camera-outline" size={containerSize * 0.15} color="#fff" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    //marginTop: { mrginTop }
  },
  imageContainer: {
    backgroundColor: '#f0f0f0', // Light background for better contrast
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'black', // Light border for subtle definition
    shadowColor: '#000', // Shadow for modern look
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5, // Elevation for Android shadow
  },
  image: {
    // No additional styling needed as width and height are dynamic
  },
  cameraIcon: {
    position: 'absolute',
    backgroundColor: '#007BFF', // Blue background for camera icon
    borderColor: '#fff',
    borderWidth: 2,
    borderRadius: 50, // Circular icon background
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4, // Adjusted padding for smaller icon
  },
});

export default ProfilePicture;
