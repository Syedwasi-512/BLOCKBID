import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  account: null, // Stores the user's wallet address
  isRegistered: false, // Indicates if the user has registered on the blockchain
  balance: 0, // Stores the user's wallet balance
  index: 0, // User role: BasicUser, Auctioneer, or Bidder
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setAccount: (state, action) => {
      state.account = action.payload;
    },
    setIsRegistered: (state, action) => {
      state.isRegistered = action.payload;
    },
    setBalance: (state, action) => {
      state.balance = action.payload;
    },
    setIndex: (state, action) => {
      state.index = action.payload;
    },
    minusBalance: (state, action) => {
       state.balance = state.balance - action.payload;
    },
    addBalance: (state, action) => {
      state.balance = state.balance - action.payload;
    },
    resetWallet: (state) => {
      state.account = null;
      state.isRegistered = false;
      state.balance = 0;
      state.index = 0;
    },
  },
});

export const { setAccount, setIsRegistered, setBalance, setIndex, resetWallet, minusBalance, addBalance } = walletSlice.actions;
export default walletSlice.reducer;
