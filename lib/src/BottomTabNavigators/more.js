import React, {useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import initializeContract from '../Ehters/Ether';
import ProfilePicture from '../Components/profilepicture';
import { useNavigation } from "@react-navigation/native";
import Button from '../Components/Button';
import { toast } from "../Components/toast";
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';  // Import useDispatch from Redux



import { useUser } from '/Users/PMLS/Desktop/Blockchain/lib/AppWrite/UserContext';
import { upgradeRole } from '../Redux/features/userSlice';


const { width, height } = Dimensions.get('window');

const More = () => {
  const [showSettingsOptions, setShowSettingsOptions] = useState(false);
  const [showRoleOptions, setShowRoleOptions] = useState(false);
  const [showHelpOptions, setShowHelpOptions] = useState(false);
  const { logout} = useUser();
  const userS = useSelector((state) => state.user.user);  // Access user from Redux state
    const walletS = useSelector((state) => state.wallet);
      const account = walletS.account;
    const dispatch = useDispatch();
    const navigation = useNavigation();
     const providerType = userS?.targets?.[0]?.providerType;

  
    // Get current user role from Redux
    const currentRole = useSelector((state) => state.user.role);
    //console.log('role: ',currentRole);
  
    const handleRoleChange = async (role) => {
      try {
        if(role == 'Auctioneer')
        {
          try {
            const contract = await initializeContract(account,false);
             await contract.upgradeToAuctioneer();
          }
          catch(error)
          {
            console.log('Error upgrading user:', error);
          }
        }
        else if(role == 'Bidder')
          {
            try {
              const contract = await initializeContract(account,false);
               await contract.upgradeToBidder();
            }
            catch(error)
            {
              console.log('Error upgrading user:', error);
            }
          }
        dispatch(upgradeRole(role));
        toast(`Role changed to ${role.replace('_', ' ')}`);
        setShowRoleOptions(false);
         navigation.navigate("Home");

      } catch (error) {
        toast('Error changing role. Please try again.');
      }
    };

    const removeUser = async () => {
      try {
        const contractInstance = await initializeContract(account, false);
 
        await contractInstance.removeUser();
       // console.log("removed ",tx);
 
     } catch (error) {
       console.log("Error listening for transactions:", error);
     }
    }
      
     const roles = [
      { name: 'Basic User', value: 'Basic_User' },
      { name: 'Auctioneer', value: 'Auctioneer' },
      { name: 'Bidder', value: 'Bidder' },
    ];


  useEffect(() => {
    if (!userS) {
      navigation.navigate("Login");
      toast('Please Log In First!');
    }

  }, [userS]);



  const handleLogout = async () => {
     if(walletS.isRegistered)
      {
        await removeUser();
      }  
      await logout();
      navigation.navigate("Login");
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileContainer}>
        <ProfilePicture containerSize={width * 0.3} />
        <View style={styles.profileContainer}>
       {userS ? ( // Check if userS exists before rendering
       <>
        {providerType === 'email' ? (
          <>
            <Text style={styles.profileName}>{userS.name}</Text>
            <Text style={styles.profileEmail}>{userS.email}</Text>
          </>
         ) : providerType === 'sms' ? (
          <>
            <Text style={styles.profilePhone}>{userS.phone}</Text>
          </>
         ) : null}
      </>
    ) : (
      <Text style={styles.loggedOutMessage}>You are not logged in</Text>
    )}
    </View>
    </View>

     
<Modal
      visible={showRoleOptions}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowRoleOptions(false)}
      >
      <View style={styles.modalOverlay}>
        <View style={styles.dialogContainer}>
          <Text style={styles.dialogTitle}>Change Role</Text>
          {roles.map((role) => (
            <TouchableOpacity
              key={role.value}
              style={styles.optionItem}
              onPress={() => {
                handleRoleChange(role.value);
              }}
            >
              <Icon
                name={currentRole === role.value ? 'check-circle' : 'radio-button-unchecked'}
                size={20}
                color={currentRole === role.value ? '#4caf50' : '#000'}
              />
              <Text style={styles.optionText}>{role.name}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.closeButton} onPress={() => setShowRoleOptions(false)} >     
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>

      
      <TouchableOpacity
         style={styles.menuItemContainer}
         onPress={() => setShowSettingsOptions(!showSettingsOptions)}
        >
         <View style={[styles.menuItem, showSettingsOptions && styles.menuItemExpanded]}>
           <Icon name="settings" size={24} color="#000" />
           <Text style={styles.menuItemText}>Settings</Text>
           <Icon name={showSettingsOptions ? 'expand-less' : 'expand-more'} size={24} color="#000" />
         </View>

         
         {showSettingsOptions && (
           <View style={styles.subMenu}>
             <TouchableOpacity style={styles.subMenuItem}>
               <Icon name="person" size={20} color="#000" />
               <Text style={styles.subMenuItemText}>Profile Settings</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.subMenuItem}>
               <Icon name="language" size={20} color="#000" />
               <Text style={styles.subMenuItemText}>Language</Text>
             </TouchableOpacity>
           </View>
         )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => setShowRoleOptions(!showRoleOptions)}
      >
        <Icon name="upgrade" size={24} color="#000" />
        <Text style={styles.menuItemText}>Change Role</Text>
        <Icon name={showHelpOptions ? 'expand-less' : 'expand-more'} size={24} color="#000" />
      </TouchableOpacity>

    
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => setShowHelpOptions(!showHelpOptions)}
      >
        <Icon name="help-outline" size={24} color="#000" />
        <Text style={styles.menuItemText}>Help & Support</Text>
        <Icon name={showHelpOptions ? 'expand-less' : 'expand-more'} size={24} color="#000" />
      </TouchableOpacity>

    
      {showHelpOptions && (
        <View style={styles.subMenu}>
          <TouchableOpacity style={styles.subMenuItem}>
            <Text style={styles.subMenuItemText}>  FAQs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.subMenuItem}>
            <Icon name="support-agent" size={20} color="#000" />
            <Text style={styles.subMenuItemText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      )}

      <Button title="Log Out" onClick={handleLogout} iconName={'sign-out'} textColor={'white'} backgroundColor={'#d9534f'} borderRadius={8} padding={5} marginTop={30} borderColor={'#d9534f'} width={width * 0.95} height={50}accessibilityLabel="Log Out" />

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  profileContainer: {
    alignItems: 'center',
    padding: width * 0.03,
    marginTop: height * 0.03,
  },
  profileName: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 0,
  },
  profileEmail: {
    color: '#007bff',
    marginTop: 4,
    fontSize: width * 0.04,
  },
  menuItemContainer: {
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
  },
  menuItemExpanded: {
    borderBottomWidth: 0, // Remove the bottom border when expanded to merge with the submenu
  },
  menuItem: {
    flexDirection: 'row',
   alignItems: 'center',
    padding: width * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
   // justifyContent: 'space-between',
  },
  menuItemText: {
    marginLeft: 16,
    fontSize: width * 0.04,
  },
  subMenu: {
    paddingLeft: width * 0.04,
   // backgroundColor: '#000050',
    padding: width * 0.04,
    backgroundColor:'white',
  },
  subMenuItem: {
    paddingVertical: 14,
    flexDirection: 'row',
    borderWidth: 2,
    margin: 5,
    borderRadius: 8,
   // backgroundColor: '#000030',
   backgroundColor:'white',
  },
  subMenuItemText: {
    fontSize: width * 0.035,
    color: '#555',
    marginLeft: 5,
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: width * 0.04,
    borderRadius: 8,
    backgroundColor: '#d9534f', // Using preferred red color
    margin: width * 0.02,
    marginTop: height * 0.1,
    elevation: 2, // For shadow on Android
    shadowColor: '#000', // For shadow on iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logoutText: {
    marginLeft: 12,
    fontSize: width * 0.04,
    color: '#fff', // White text for contrast
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  optionText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#000',
  },
  closeButton: {
    marginTop: 20,
    alignSelf: 'flex-end',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#4caf50',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default More;
