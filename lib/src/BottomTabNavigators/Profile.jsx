import { View, Text, TouchableOpacity, ScrollView, Dimensions, Alert, Image } from 'react-native';
import React, { useState, useEffect } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from '../style/ProfileStyle';
import { useSelector } from 'react-redux';
import { updateProfile, setProfileImage } from '../Redux/features/profileSlice';  // Import actions
import { useDispatch } from 'react-redux';  // Import useDispatch from Redux
import InputField from '../Components/InputField';
import { useUser } from '../../AppWrite/UserContext';
import ProfilePicture from '../Components/profilepicture';
import Button from '../Components/Button';
import Exstyles from '../style/Exstyles';
import { useNavigation } from "@react-navigation/native";
import { toast } from "../Components/toast";


const { width, height } = Dimensions.get('window');

const Profile = ({ route }) => {
  const { storeData, uploadImage } = useUser();
    const dispatch = useDispatch();  // Use Redux dispatch
  const userData = useSelector((state) => state.user.user); // Access user from Redux state
  //console.log('user information:', userData);
    const isProfile = useSelector((state) => state.profile.isProfileSet);  // Access profile from Redux state
    let title =  'Save';
    if(isProfile)
    {
      title = 'Update'
    }

  const profileS = useSelector((state) => state.profile.profile);  // Access profile from Redux state
 //console.log('profile information:', isProfile);


  const isNewUser = route.params?.isNewUser || false;
  const [name, setName] = useState(profileS?.full_name || userData?.fullName || '');
  //console.log ('name :',name);
  const [uname, setUname] = useState(profileS?.user_name || userData?.name || '');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState(profileS?.date_of_birth ? new Date(profileS.date_of_birth) : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isEditable, setIsEditable] = useState({
    name: false,
    uname: false,
    dob: false,
  });
  
  const { phone } = route.params || {}; // Ensures route.params exists, avoids errors if undefined
  const navigation = useNavigation();

  useEffect(() => {
    calculateAge(dob);
    //console.log(profileS.profile.date_of_birth);
  }, [dob]);

  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || dob;
    setShowDatePicker(false);
    setDob(currentDate);
    calculateAge(currentDate);
    console.log(dob);
  };

  const handleImageUpload = (imageUrl) => {
    console.log('Image URL from child:', imageUrl);

    // Save to Redux
    dispatch(setProfileImage(imageUrl));

    // Optional: Save to Appwrite DB here
    // saveImageToAppwrite(imageUrl);
  };

  const handleSubmit = async () => {
    const ageAsNumber = parseInt(age, 10); 
    try {
      if (isNewUser) {
        const res = await storeData(userId=userData.$id, name, uname, dob, ageAsNumber, email= null, phone);
        if(res)
        {
          toast('Profile successfully saved');
           navigation.navigate('HomeP');
        }
        
      } else {
        await storeData(userId=userData.$id, name, uname, dob, ageAsNumber, email=userData.email, null);
        console.log("birth ", dob);
        toast('Profile updated successfully');
      }
    } catch (error) {
      console.error('Failed to store data:', error);
    }
  };

  const calculateAge = (dob) => {
    const today = new Date();
    let calculatedAge = today.getFullYear() - dob.getFullYear();
    const monthDifference = today.getMonth() - dob.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < dob.getDate())) {
      calculatedAge--;
    }
    setAge(calculatedAge.toString());
  };

  const toggleEdit = (field) => {
    setIsEditable(prevState => ({
      ...prevState,
      [field]: !prevState[field]
    }));
  };

  return (
    <ScrollView contentContainerStyle={Exstyles.scrollContent}>
      <View style={[Exstyles.mainView, {justifyContent: 'flex-start'}]}>
        <View style= {{width: width * 1.0, height: height * 0.42, backgroundColor: 'black' ,    overflow: 'hidden',borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,}}>
          <Image 
          source={require('../Components/proff.jpg')} // Update with your image path
          style={{width:'100%', height: '100%'}}
          resizeMode="cover" // or "contain" based on your requirement
          />
       </View>
         <View style={[Exstyles.whiteContainer, { padding: 20,  width: width * 0.90, justifyContent: 'flex-end', marginTop: -150, borderColor: 'black', borderWidth: 3}]}>
          <ProfilePicture containerSize={width * 0.35}  marginTop={-70} onImageUploaded={handleImageUpload} />

          <View style={Exstyles.ViewForm}>
            <View style={{ flexDirection: 'row' }}>
              <Text style={[Exstyles.title, { marginBottom: 15, marginTop: 20 }]}>My Profile</Text>
              <MIcon style={{ marginTop: 20 }} name='account-edit' size={30} color="black" />
            </View>

            <View style={Exstyles.formFields}>
              
              {/* Full Name Field */}
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <InputField
                  label={'Full Name'}
                  placeholder={'John Doe'}
                  secureTextEntry={false}
                  value={name}
                  editable={isEditable.name}
                  onChangeText={setName}
                />
                <TouchableOpacity onPress={() => toggleEdit('name')}>
                  <MIcon name={isEditable.name ? 'check' : 'pencil'} size={24} color="black" />
                </TouchableOpacity>
              </View>

              {isNewUser ? (
                <>
                  {/* Username Field for New Users */}
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <InputField
                      label={'User Name'}
                      placeholder={'john_123'}
                      secureTextEntry={false}
                      value={uname}
                      editable={isEditable.uname}
                      onChangeText={setUname}
                    />
                    <TouchableOpacity onPress={() => toggleEdit('uname')}>
                      <MIcon name={isEditable.uname ? 'check' : 'pencil'} size={24} color="black" />
                    </TouchableOpacity>
                  </View>

                  {route.params?.phone && (
                    <InputField
                      label={'Phone Number'}
                      placeholder={''}
                      secureTextEntry={false}
                      value={route.params.phone}
                      editable={false}
                    />
                  )}
                </>
              ) : (
                <>
                  {/* Username Field for Existing Users */}
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <InputField
                      label={'User Name'}
                      placeholder={'john_123'}
                      secureTextEntry={false}
                      value={uname}
                      editable={false}
                    />
                  </View>
                </>
              )}

              {/* DOB Field */}
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.label}>DOB</Text>
                <TouchableOpacity style={styles.dateInputContainer} onPress={() => setShowDatePicker(true)} disabled={!isEditable.dob}>
                  <Text style={styles.dateInput}>{dob.toLocaleDateString()}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleEdit('dob')}>
                  <MIcon name={isEditable.dob ? 'check' : 'pencil'} size={24} color="black" />
                </TouchableOpacity>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={dob}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                />
              )}

              {/* Age Field (Non-Editable) */}
              <InputField
                label={'Age'}
                placeholder={'0'}
                secureTextEntry={false}
                editable={false}
                value={age?.toString() || ''}
              />

              {/* Save Button */}
              <Button
                title={title}
                iconName={'save'}
                textColor={'white'}
                backgroundColor={'#3A2F82'}
                borderRadius={10}
                padding={8}
                marginTop={20}
                borderColor={'#1D1550'}
                onClick={handleSubmit}
                width={width * 0.4}
                height={50}
                accessibilityLabel="Save Profile"
              />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default Profile;
