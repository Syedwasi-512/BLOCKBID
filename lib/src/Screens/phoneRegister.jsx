import React, {useState} from "react";
import Exstyles from "../style/Exstyles";
import { View, TextInput, TouchableOpacity, Alert, Text, StyleSheet,ScrollView ,Dimensions } from 'react-native'; 
import { useUser } from '../../AppWrite/UserContext';
import { useNavigation } from "@react-navigation/native";
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons'; // For icons like phone, lock, etc.
 // For icons like phone, lock, etc.
import AntDesign from 'react-native-vector-icons/AntDesign'; // For additional icons
import Ionicons from 'react-native-vector-icons/Ionicons'; // For OTP field icons
import Button from "../Components/Button";
import InputField from "../Components/InputField";

//import { TouchableHighlight } from "react-native-gesture-handler";



const { width, height } = Dimensions.get('window');


const PhoneRegister = ()=> {
    const { phoneReg } = useUser();
    const { phoneLogin } = useUser();
    const [phone, setPhone] = useState('+92');
    const [otp, setOtp] = useState(''); 
    const navigation = useNavigation();
  
    const sendOtp = () => {
      // Simulate OTP send
      if (phone.length === 13) {
        //Alert.alert('OTP Sent', `OTP has been sent to ${phoneNumber}`);
        phoneReg(phone);
        //setOtpSent(true);

      } else {
        Alert.alert('Invalid Number', 'Please enter a valid phone number');
      }
    };

    const handlePhoneLogin = async () => {
      if(otp.length === 6) {
        const res = await phoneLogin(otp);
        if (res) {
          navigation.navigate('Profile', { isNewUser: true, phone });
        }
      } else {
        Alert.alert('Invalid OTP', 'Please enter a valid OTP');
      }
    };
    
    return (  
      <LinearGradient colors={['#483B99', '#1D1551']} style={[Exstyles.gradient, {width: '100%',height: '100%',}]}>
      <ScrollView contentContainerStyle={Exstyles.scrollContent}>
      <View style={Exstyles.mainView}>
        <View style={Exstyles.whiteContainer}>
        <View style={Exstyles.ViewForm}>
           <MIcon name='account' size={60} color="black"  />
             <Text style={Exstyles.title}>Register</Text>
             <View style={Exstyles.formFields}>
             <View style={{flexDirection: 'row', }}>
       <Icon name="phone" size={20} color="#483B99" style={{marginTop: 6}} />
       <InputField label={' Phone No:'} placeholder={''} keyboardType={"numeric"} value={phone}  onChangeText={setPhone} />
      </View> 
      <Button title="Get OTP" onClick={sendOtp} iconName={'clock-o'} textColor={'white'} backgroundColor={'#483B99'} borderRadius={15} padding={0} marginTop={5} borderColor={'#483B99'} width={width * 0.28} height={35} accessibilityLabel="Get Otp" />

      <View style={{flexDirection: 'row',}}>
      <MIcon name='key' size={20} color="#483B99" style={{marginTop: 6}}  />
      <InputField label={' Enter OTP:'} placeholder={'******'} keyboardType={"numeric"} value={otp}  onChangeText={setOtp} />
      </View> 

      <Button title="Register" iconName={'address-book'} onClick={handlePhoneLogin} textColor={'white'} backgroundColor={'black'} borderRadius={15} padding={0} marginTop={8} borderColor={'black'} width={width * 0.38} height={40} accessibilityLabel="Register" />

      <Text style={[{color: 'black', fontSize: width * 0.06, fontWeight: 'bold',textAlign: 'center', }]}>------------</Text>

      <Button title="Login" iconName={'sign-in'} onClick={()=> navigation.navigate('Login')} textColor={'black'} backgroundColor={'483B99'} borderRadius={15} padding={0} marginTop={8} borderColor={'orange'} width={width * 0.45} height={40} accessibilityLabel="Login" />
      </View>
      </View>
     </View>
     </View>
      </ScrollView> 
      </LinearGradient> 
  );  
};  

const styles = StyleSheet.create({  
  container: {
    //flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',

  },
  input: {  
    width: '60%',  
    height: 50,  
    borderWidth: 1,  
    borderColor: '#ccc',  
    borderRadius: 5,  
    paddingHorizontal: 16,  
    marginVertical: 12,  
   // flexDirection: 'row'
  },  
  button: {  
    width: 70,  
    height: 50,  
    backgroundColor: '#007AFF',  
    borderRadius: 5,  
    justifyContent: 'center',  
    alignItems: 'center',  
    //marginTop: 24,  
    marginLeft: 20,
    marginVertical: 12,  

  },  
  buttonText: {  
    color: 'white',  
    fontSize: 16,  
    fontWeight: 'bold',  
  },  
});  

export default PhoneRegister;