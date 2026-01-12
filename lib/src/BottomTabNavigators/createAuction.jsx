import React, { useState, useEffect, useReducer, useCallback } from "react";
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Dimensions, Image, Alert,
} from "react-native";
import Button from "../Components/Button";
import DatePicker from 'react-native-date-picker'
import axios from 'axios';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Exstyles from "../style/Exstyles";
import { ethers } from "ethers";
import { useSelector } from "react-redux";
import { toast } from "../Components/toast";
import initializeContract from "../Ehters/Ether";
import * as ImagePicker from "react-native-image-picker";

const { width } = Dimensions.get("window");

const MyPlugin = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("0.1");
  const [reservePrice, setReservePrice] = useState("1");
  const [minBidIncrement, setMinBidIncrement] = useState("0.05");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [startTime, setStarttime] = useState(0);
  const [endTime, setEndtime] = useState(0);
  const [showPicker, setShowPicker] = useState(false);
  const [isStartTime, setIsStartTime] = useState(true);
  const [images, setImages] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const walletS = useSelector((state) => state.wallet);
  const account = walletS.account;
  const userRole = useSelector((state) => state.user.role);
  const CLOUD_NAME = 'dkimv7eoy';
  const UPLOAD_PRESET = 'blockbid_preset';
  //console.log('role :', userRole);
const categories = [
  { id: 1, name: 'Electronics', icon: 'tv' },
  { id: 2, name: 'Furniture', icon: 'weekend' },
  { id: 3, name: 'Sports', icon: 'sports-soccer' },
  { id: 4, name: 'Vehicles', icon: 'directions-car' },
  { id: 5, name: 'Fashion', icon: 'style' },
  { id: 6, name: 'Fruits', icon: 'local-grocery-store' },
];

 useFocusEffect(
  useCallback(() => {
    if (userRole !== "Auctioneer") {
      toast("Please upgrade to Auctioneer first!");
      navigation.navigate("Home");
    }
  }, [userRole])
);
  const convertToUnix = (date) => Math.floor(date.getTime() / 1000); // Convert date to Unix timestamp

const handleConfirm = (selectedDate) => {
  setShowPicker(false);
  const unixTimestamp = convertToUnix(selectedDate);
    if (isStartTime) {
    setStarttime(unixTimestamp);  // Set start time
    setStartDate(selectedDate);
  } else {
    setEndtime(unixTimestamp);  // Set end time
    setEndDate(selectedDate);
    //console.log('Selected End Time (Unix):', unixTimestamp);
  }
};


  const handleImagePick =  () => {
    const options = {
      title: "Select Image",
      mediaType: "photo",
      maxWidth: 800,
      maxHeight: 800,
    };

    ImagePicker.launchImageLibrary(options, async (response) => {
      if (response.didCancel) {
        console.log("User cancelled image picker");
      } else if (response.errorCode) {
        console.log("ImagePicker Error: ", response.errorMessage);
      } else {
       const localUri = response.assets[0].uri;

      try {
        const formData = new FormData();
        formData.append("file", {
          uri: localUri,
          type: "image/jpeg",
          name: "auction_item.jpg",
        });
        formData.append("upload_preset", UPLOAD_PRESET);

        const cloudinaryURL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
        const uploadResponse = await axios.post(cloudinaryURL, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const imageUrl = uploadResponse.data.secure_url;

        // Save Cloudinary image URL to state
        setImages((prev) => [...prev, imageUrl]);
        console.log("Image uploaded:", imageUrl);
      } catch (error) {
        console.error("Cloudinary upload failed:", error);
      }
      }
    });
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const validateInputs = () => {
    if (!title || title.length === 0) return "Title is required.";
    if (title.length > 20) return "Title should not exceed 20 characters.";
    if (!description || description.length === 0) return "Description is required.";
    if (description.length > 50) return "Description should not exceed 50 characters.";
    if (!basePrice || isNaN(basePrice) || basePrice <= 0) return "Base price must be a valid positive number.";
    if (!reservePrice || isNaN(reservePrice) || reservePrice <= 0) return "Reserve price must be a valid positive number.";
    if (!startTime || !endTime || endTime <= startTime) return "Invalid start or end times.";
    if (!selectedCategoryId) return "Please select a category.";
    if (images.length < 1) return "Upload at least 1 image.";
    return null;
  };

  const CreateAuction = async () => {
    const error = validateInputs();
    if (error) {
      toast(error);
     // console.log('function  error :',error);
      return;
    }

    try {
      const contract = await initializeContract(account, false);
      await contract.createAuction(
        title,
        description,
        ethers.utils.parseEther(basePrice),
        ethers.utils.parseEther(minBidIncrement),
        ethers.utils.parseEther(reservePrice),
        startTime,
        endTime,
        images,
        selectedCategoryId
      );
      toast("Auction created successfully!");
      navigation.navigate("Home");
    } catch (error) {
      toast("Failed to create auction. Please try again.");
      console.log("failed ",error);
    }
  };

  return (
    <ScrollView contentContainerStyle={[Exstyles.scrollContent, { paddingTop: 10 }]}>
      <View style={Exstyles.mainView}>
        <View style={Exstyles.whiteContainer}>
          <Text style={[Exstyles.title, { color: "#6B5BFF", marginBottom: 10, marginTop: -20 }]}>Create Auction</Text>

          <View style={Exstyles.formFields}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter auction title"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: "top" }]}
                placeholder="Enter auction description"
                value={description}
                onChangeText={setDescription}
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Base Price</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter base price"
                keyboardType="numeric"
                value={basePrice}
                onChangeText={setBasePrice}
              />
            </View>

            <View style={styles.timePickerContainer}>
              <Text style={styles.label}>Enter Start and End Time</Text>
              <View style={styles.timeButtonsRow}>
              <Button
                title=" Start Time"
                textColor={'white'}
                backgroundColor={'#3A2F82'}
                borderRadius={5}
                padding={0}
                marginTop={10}
                borderColor={'#1D1550'}
                onClick={() => {
                  setIsStartTime(true);
                  setShowPicker(true);
                }}
                width={width * 0.27}
                height={38}
                accessibilityLabel="start Auction"
              />
                <Button
                title=" End Time"
                textColor={'white'}
                backgroundColor={'#3A2F82'}
                borderRadius={5}
                padding={3}
                marginTop={10}
                borderColor={'#1D1550'}
                onClick={() => {
                  setIsStartTime(false);
                  setShowPicker(true);
                }}
                width={width * 0.27}
                height={38}
                accessibilityLabel="end Auction"
              />
              </View>

              <View style={styles.timeDisplayContainer}>
                {startDate && <Text>Start Time: {startDate.toString()}</Text>}
                {endDate && <Text>End Time: {endDate.toString()}</Text>}
              </View>
            </View>

            {showPicker && (
              <DatePicker
                date={new Date()}
                mode="datetime"
                is24Hour={true}
                modal
                open={showPicker}
                onConfirm={handleConfirm}
                onCancel={() => setShowPicker(false)}
              />
            )}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Minimum Bid Price (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter minimum bid price"
                keyboardType="numeric"
                value={minBidIncrement}
                onChangeText={setMinBidIncrement}
              />
            </View>

  <View style={styles.inputContainer}>
  <Text style={styles.label}>Select Category</Text>
  
  {/* Wrap the category list inside a ScrollView for scrolling */}
  <ScrollView 
    horizontal 
    showsHorizontalScrollIndicator={false} 
    style={styles.categoryScrollContainer}
  >
    {categories.map((cat) => (
      <TouchableOpacity
        key={cat.id}
        style={[
          styles.categoryItem,
          selectedCategoryId === cat.id && styles.categoryItemSelected
        ]}
        onPress={() => setSelectedCategoryId(cat.id)}
      >
        <MaterialIcons
          name={cat.icon}
          size={24}
          color={selectedCategoryId === cat.id ? 'white' : '#6B5BFF'}
          style={{ marginRight: 10 }}
        />
        <Text style={[
          styles.categoryText,
          selectedCategoryId === cat.id && { color: 'white' }
        ]}>
          {cat.name}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
</View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Upload Images (Minimum 4)</Text>
              <View style={styles.imagePickerContainer}>
                {images.length < 4 ? (
                  <Button
                  title="Upload Image"
                  textColor={'white'}
                  backgroundColor={'#6B5BFF'}
                  borderRadius={10}
                  padding={3}
                  marginTop={10}
                  borderColor={'#6B5BFF'}
                  onClick={handleImagePick}
                  width={width * 0.42}
                  height={40}
                  accessibilityLabel="upload images"
                />
                ) : (
                  <Text style={styles.imageLimitText}>You have reached the image upload limit.</Text>
                )}
              </View>
            </View>

            {images.length > 0 && (
              <View style={styles.imageCardContainer}>
                 {images.map((imgUrl, index) => (
                  <View key={index} style={styles.imageCard}>
                    <Image source={{ uri: imgUrl }} style={styles.imageThumbnail} />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Text style={styles.removeImageText}>X</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

<Button
                title="Create Auction"
                iconName={'gavel'}
                textColor={'white'}
                backgroundColor={'#3A2F82'}
                borderRadius={10}
                padding={8}
                marginTop={10}
                borderColor={'#1D1550'}
                onClick={CreateAuction}
                width={width * 0.42}
                height={50}
                accessibilityLabel="start Auction"
              />
          </View>
        </View>
        </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3C3C3C',
    marginBottom: 5,
  },
  input: {
    height: 40,
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 10,
    backgroundColor: '#F1F5F9',
  },
  dateTimePickerContainer: {
    marginVertical: 15,
  },
  dateTimePickerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3C3C3C',
    marginBottom: 5,
  },
  dateTimePicker: {
    height: 40,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 10,
    backgroundColor: '#F1F5F9',
  },
  dateTimeText: {
    fontSize: 14,
    color: '#3C3C3C',
  },
  imagePickerContainer: {
    marginVertical: 15,
  },
  timeButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeDisplayContainer: {
    marginTop: 10,
  },
  timeButton: {
    width: '48%',
    height: 40,
    borderRadius: 8,
    backgroundColor: '#3A2F82',
  },
  imageLimitText: {
    color: '#6B5BFF',
    fontSize: 14,
    marginBottom: 5,
  },
  imageCardContainer: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  timePickerContainer: {
    marginVertical: 15,
  },
  imageCard: {
    marginRight: 10,
    marginBottom: 10,
    position: 'relative',
  },
  imageThumbnail: {
    width: 100,
    height: 100,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 15,
    padding: 5,
  },
  removeImageText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  createButtonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  categoryScroll: {
  marginTop: 10,
},
categoryScrollContainer: {
  marginTop: 10,
  paddingBottom: 10,
  // Ensure it has space and scrolls inside the container
},
categoryList: {
  flexDirection: 'row',
  marginTop: 10,
},
categoryItem: {
  flexDirection: 'row',
  alignItems: 'center',
  padding: 12,
  marginRight: 15, // Space between items
  backgroundColor: '#F1F5F9',
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#D1D5DB',
  width: 120, // Set width to make the buttons consistent
  justifyContent: 'center',
},

categoryItemSelected: {
  backgroundColor: '#6B5BFF',
  borderColor: '#6B5BFF',
},

categoryText: {
  fontSize: 14,
  color: '#6B5BFF',
}
});

export default MyPlugin;
