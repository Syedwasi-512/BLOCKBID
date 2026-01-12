import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../features/userSlice'; // Import the user slice reducer
import profileSlice from '../features/profileSlice'; // Import the user slice reducer
import walletSlice from '../features/walletSlice'


// Configure the Redux store
const store = configureStore({
  reducer: {
    user: userReducer, // the user slice to the store
    profile: profileSlice,
    wallet: walletSlice
  },
});

export default store;
