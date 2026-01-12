import { createSlice } from '@reduxjs/toolkit';

const initialState = {
 profile: null,
  isProfileSet: false, // New boolean to track if the profile is set
  image: 'https://res.cloudinary.com/dkimv7eoy/image/upload/v1746899329/qwl8ffccoppz32led7dd.jpg'
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setProfile: (state, action) => {
      //const { user_name, Email, full_name, phone_no, date_of_birth } = action.payload;
      state.profile = action.payload;
      state.isProfileSet = true; // Mark profile as set
    },
    setProfileImage: (state, action) => {
      //const { user_name, Email, full_name, phone_no, date_of_birth } = action.payload;
      state.image = action.payload;
      //state.isProfileSet = true; // Mark profile as set
    },
    updateProfile: (state, action) => {
      const { username, email, fullName, phone } = action.payload;
      state.username = username || state.username;
      state.email = email || state.email;
      state.fullName = fullName || state.fullName;
      state.phone = phone || state.phone;
      //state.dateOfBirth = dateOfBirth || state.dateOfBirth;
      state.isProfileSet = true; // Ensure it's marked as set after update
    },
    clearProfile: (state) => {
      state.profile = null;
      state.isProfileSet = false; // Reset the profile status
    },
  },
});

export const { setProfile, updateProfile, clearProfile, setProfileImage } = profileSlice.actions;

export default profileSlice.reducer;
