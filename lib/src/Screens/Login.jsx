import React, {useEffect, useState } from 'react';  
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native'; 
import { useUser } from '../../AppWrite/UserContext';
import LinearGradient from 'react-native-linear-gradient';
import InputField from '../Components/InputField';
import Button from '../Components/Button';
import { useNavigation } from "@react-navigation/native";
import { useSelector } from 'react-redux';
import Exstyles from '../style/Exstyles';
import { toast } from "../Components/toast";
import Logo from "../Components/Logo";
import Icon from 'react-native-vector-icons/MaterialIcons';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons'; // For icons like phone, lock, etc.




const { width } = Dimensions.get('window');
const SignInScreen = () => {  
  const [email, setEmail] = useState('');  
  const [password, setPassword] = useState(''); 
  const userS = useSelector((state) => state.user.user);  // Access user from Redux state
  const { current: user, login } = useUser();

  const navigation = useNavigation();

  useEffect(() => {
    if (userS != null) {
      toast('You are already logged in');
      navigation.navigate("HomeP");
    } 
    setEmail('');
    setPassword('');
  }, [userS]);

  const handleLogin = async () => {  
    if (!email || !password) {
      toast('Please enter both email and password.');
      return;
    }
  
    try {
      await login(email, password);
      navigation.navigate("HomeP");
    } catch (error) {
      //console.error('Login Error:', error);
      toast('Login failed. Please check your credentials and try again.');
    }
  };
    

  return (  
    <LinearGradient colors={['#483B99', '#1D1551']} style={Exstyles.gradient}>
    <ScrollView contentContainerStyle={Exstyles.scrollContent}>
      <View style={Exstyles.mainView}>
        <View style={Exstyles.whiteContainer}>
          <View style={{marginBottom: 20,} }>
          <Logo />
          </View>

          <View style={Exstyles.ViewForm}>
            <Text style={styles.signInText}>Sign in to your account</Text>

            <View style={Exstyles.formFields}>
               <View style={{flexDirection: 'row',}}>
                <MIcon name='email' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
                <InputField label={'Email'} placeholder={'kashan@gmail.com'} keyboardType={"email-address"} autoComplete={"email"} value={email}  onChangeText={setEmail} />
               </View>

              <View style={{flexDirection: 'row',}}>
              <Icon name='password' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
              <InputField label={'Password'} placeholder={'.......'} secureTextEntry={true} value={password} visibler={true}  onChangeText={setPassword} />
              </View>

              <Button title="SIGN IN" onClick={handleLogin} iconName={'sign-in'} textColor={'white'} backgroundColor={'#483B99'} borderRadius={15} padding={8} marginTop={20} borderColor={'#483B99'} width={width * 0.4} height={50}accessibilityLabel="Sign in to your account" />
              


            </View>

            <View style={Exstyles.signContainer}>
              <Text style={Exstyles.signUpText}>Don't have an account?   </Text>
              <Button title="SIGN UP" iconName={'user-plus'} onClick={()=>navigation.navigate('Signup')} textColor={'blue'} backgroundColor={'white'} borderRadius={0} padding={0} marginTop={0} borderColor={'white'} width={width * 0.20} height={30} accessibilityLabel="Sign up to your account" />

            </View>

          </View>

        </View>
      </View>
    </ScrollView>
  </LinearGradient>
);
};

export default SignInScreen;

const styles = StyleSheet.create({

signInText: {
  fontSize: width * 0.05, // Responsive font size
  fontWeight: "600",
  color: 'rgba(53, 42, 121, 1)',
  fontFamily: "Poppins",
  marginBottom: 20,
  textAlign: 'center',
},

});