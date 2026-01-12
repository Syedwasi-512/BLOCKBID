import { createSlice } from '@reduxjs/toolkit';

// Define initial state for the user slice
const initialState = {
  user: null,
  isAuthenticated: false,
  role: 'Basic_User'
};

// Create the user slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.role = 'Basic_User';
    },
    upgradeRole: (state, action) => {
      state.role = action.payload;
     // state.isAuthenticated = true;
    },
    
  },
});

// Export actions
export const { setUser, clearUser, upgradeRole } = userSlice.actions;

// Export the reducer to be used in the store
export default userSlice.reducer;
