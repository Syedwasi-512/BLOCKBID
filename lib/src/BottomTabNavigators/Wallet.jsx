// UNCHANGED IMPORTS...
import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, FlatList,
  TouchableOpacity, StyleSheet, Dimensions,
  Modal, ActivityIndicator
} from 'react-native';
import { ethers } from 'ethers';
import { useSelector, useDispatch } from 'react-redux';
import initializeContract from '../Ehters/Ether';
import Button from '../Components/Button';
import { toast } from "../Components/toast";
import { useNavigation } from "@react-navigation/native";
import Exstyles from '../style/Exstyles';
import { setIsRegistered, setAccount, setBalance } from '../Redux/features/walletSlice';

const { width } = Dimensions.get('window');

const WalletDetails = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const userS = useSelector((state) => state.user.user);
  const walletS = useSelector((state) => state.wallet);

  const [account, setAccountState] = useState(walletS.account || '');
  const [bal, setBal] = useState(null);
  const [editable, setEditable] = useState(!walletS.account);
  const [accountsList, setAccountsList] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const name = useMemo(() => {
    if (!userS) return '';
    return userS.phoneVerification ? userS.phone : userS.name;
  }, [userS]);

  const GANACHE_PROVIDER_URL = 'http://192.168.100.48:7545';
  const ganacheProvider = useMemo(() => new ethers.providers.JsonRpcProvider(GANACHE_PROVIDER_URL), []);

  useEffect(() => {
    const fetchGanacheAccounts = async () => {
      try {
        const accounts = await ganacheProvider.listAccounts();
        setAccountsList(accounts.slice(1, 10));
      } catch (error) {
        toast.error('Error fetching Ganache accounts:');
      }
    };

    fetchGanacheAccounts();
  }, [ganacheProvider]);

  useEffect(() => {
    const fetchBalance = async () => {
      if (!account) return;
      try {
        const balance = await ganacheProvider.getBalance(account);
        const formatted = parseFloat(ethers.utils.formatEther(balance)).toFixed(4);
        setBal(formatted);
        dispatch(setBalance(formatted));
      } catch (error) {
        console.error('Error fetching balance:', error);
      }
    };

    fetchBalance();
  }, [account, ganacheProvider]);

  useEffect(() => {
  const getTransactions = async () => {
    try {
      const contractInstance = await initializeContract(account, false);
      const transactionIds = await contractInstance.getUserTransactions(account);
      const auctionIds = transactionIds.map(id =>
        id.hex ? parseInt(id.hex, 16) : Number(id.toString())
      );

      const transactionDetails = await Promise.all(
        auctionIds.map(async (auctionId) => {
          const details = await contractInstance.getAuctionDetails(auctionId);
          return {
            auctionId,
            title: details[1],
            highestBid: ethers.utils.formatEther(details[8]),
            auctioneer: details[0],
            isActive: details[13],
          };
        })
      );

      setTransactions(transactionDetails);
    } catch (error) {
      console.error("Error fetching user transactions:", error);
    } finally {
      // Ensure the loader is shown for at least 1 second
      setTimeout(() => setLoading(false), 1000);
    }
  };

  if (account) {
    getTransactions();
  } else {
    // No account, still delay loading indicator for 1 second
    setTimeout(() => setLoading(false), 1000);
  }
}, [account]);

  const toggleEditable = (status) => {
    setEditable(status);
    if (status) setAccountState('');
  };

  const selectAccount = (selectedAccount) => {
    setAccountState(selectedAccount);
    toggleEditable(false);
  };

  const registerUser = async () => {
    try {
      const contract = await initializeContract(account, true);
      await contract.registerUser(name, userS.$id);
      toast('Account Registered. Your account has been registered successfully.');
      navigation.navigate("Home");
    } catch (error) {
      const errorMessage = error.message || "Registration Failed. Error registering user.";
      toast.error(errorMessage);
    }
  };

  const registerAccount = () => {
    if (account) {
      dispatch(setAccount(account));
      dispatch(setIsRegistered(true));
      registerUser();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading Transactions...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[Exstyles.scrollContent, { paddingTop: 20 }]}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Wallet Details</Text>

          <View style={styles.balanceContainer}>
            <Text style={styles.sectionTitle}>Current Account</Text>

            {editable ? (
              <Modal visible={editable} animationType="slide" transparent={true}>
                <View style={styles.modalContainer}>
                  <View style={styles.modalContent}>
                    <Text style={styles.sectionTitle}>Select Account</Text>
                    <FlatList
                      data={accountsList}
                      keyExtractor={(item) => item}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.accountItem}
                          onPress={() => selectAccount(item)}
                        >
                          <Text style={styles.accountText}>{item}</Text>
                        </TouchableOpacity>
                      )}
                      style={{ maxHeight: 300 }}
                      nestedScrollEnabled
                    />
                    <TouchableOpacity onPress={() => toggleEditable(false)} style={styles.closeButton}>
                      <Text style={styles.closeText}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            ) : (
              <>
                <Text style={styles.accountText}>{account}</Text>
                <Button
                  title="Change Account"
                  onClick={() => toggleEditable(true)}
                  textColor="white"
                  backgroundColor="#3B82F6"
                  borderRadius={8}
                  padding={5}
                  marginTop={10}
                  borderColor="#3B82F6"
                  width={width * 0.38}
                  height={40}
                />
              </>
            )}

            <Text style={styles.sectionTitle}>Current Balance</Text>
            <Text style={styles.balance}>{bal || '0.0000'} ETH</Text>
          </View>

          {!editable && (
            <Button
              title="Register Account"
              onClick={registerAccount}
              textColor="white"
              backgroundColor="#10B981"
              borderRadius={8}
              padding={5}
              marginTop={20}
              borderColor="#10B981"
              width={width * 0.5}
              height={40}
            />
          )}

          <View style={styles.transactionContainer}>
            <Text style={styles.header}>My Bidding Transactions</Text>
            {transactions.length === 0 ? (
              <Text style={styles.noData}>You haven't placed any bids yet.</Text>
            ) : (
              <View style={{ marginTop: 10 }}>
                {transactions.map((item) => (
                  <View key={item.auctionId} style={[styles.transactionContainer, { marginBottom: 16 }]}>
                    <Text style={styles.head}>Auction #{item.auctionId}: {item.title}</Text>
                    <Text style={styles.detail}>Highest Bid: {item.highestBid} ETH</Text>
                    <Text style={styles.detail}>
                      Auctioneer: {item.auctioneer.slice(0, 6)}...{item.auctioneer.slice(-4)}
                    </Text>
                    <Text style={[styles.status, { backgroundColor: item.isActive ? "#2ecc71" : "#e74c3c" }]}>
                      {item.isActive ? "Active" : "Closed"}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: 400,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minHeight: 600,
    padding: 24,
  },
    header: { fontSize: 18, fontWeight: "bold", marginBottom: 15, color: "#3B82F6", marginTop: 10 },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 24,
  },
  head: {
    fontSize: 16,
    fontWeight: '400',
    color: '#1F2937',
    marginBottom: 15,
  },
  section: {
    flex: 1,
  },
  balanceContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 8,
  },
  accountItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  accountText: {
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 300,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  closeButton: {
    marginTop: 15,
    alignItems: 'center',
    backgroundColor: '#007BFF',
    padding: 10,
    borderRadius: 5,
  },
  closeText: {
    color: 'white',
    fontSize: 16,
  },
  balance: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3B82F6',
  },
  transactionContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  accountItem: {
    padding: 12,
    backgroundColor: '#E5E7EB',
    marginBottom: 8,
    borderRadius: 8,
  },
  accountText: {
    fontSize: 16,
    color: '#1F2937',
  },
  noAccountsText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  detail: {
  fontSize: 14,
  color: "#4B5563",
  marginTop: 4,
},
status: {
  marginTop: 10,
  fontSize: 14,
  fontWeight: "bold",
  color: "#fff",
  paddingVertical: 5,
  textAlign: "center",
  borderRadius: 5,
},
});

export default WalletDetails;
