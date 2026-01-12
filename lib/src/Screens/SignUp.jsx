import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert,ScrollView, Dimensions } from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { useUser } from '../../AppWrite/UserContext';
import InputField from '../Components/InputField';
import Button from '../Components/Button';
import Exstyles from '../style/Exstyles';
import EIcon from 'react-native-vector-icons/EvilIcons';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons'; // For icons like phone, lock, etc.



const { width, height } = Dimensions.get('window');

const SignupPage = () => {
  const [email, setEmail] = useState('');
  const [username, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [pswrd2, setPswrd2] = useState('');
  const { register } = useUser();


  const navigation = useNavigation();

  const handleRegister = async () => {
    if (!email || !password || !pswrd2) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    if (password !== pswrd2) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    try {
      await register(email, password, username);
      Alert.alert('Success', 'Registration successful!');
      navigation.navigate('HomeP', { Mehtod:'email', Email: email, Username: username });
    } catch (error) {
      Alert.alert('Error', `Registration failed: ${error.message}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { alignSelf: 'flex-start' }]} numberOfLines={1}>BlockBid</Text>

      <ScrollView style={styles.container2} contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.textEnter,{fontSize: width * 0.05,fontFamily: 'Inter_18pt-Black',fontWeight: '600', marginTop:20}]}>Create an account</Text>
        <Text style={styles.textEnter}>Enter your email to sign up for this app</Text>

        <View style={{flexDirection: 'row',}}>
        <EIcon name='user' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
        <InputField label={'UserName'} placeholder={'User_name'} value={username}  onChangeText={setUserName}/>
        </View>

        <View style={{flexDirection: 'row',}}>
        <MIcon name='email' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
        <InputField label={'Email'} placeholder={'kashan@gmail.com'} value={email}  onChangeText={setEmail}/>
        </View>

        <View style={{flexDirection: 'row',}}>
        <Icon name='password' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
        <InputField label={'Password'} placeholder={'*********'} secureTextEntry={true} value={password}  onChangeText={setPassword}/>
        </View>

        <View style={{flexDirection: 'row',}}>
        <Icon name='password' size={20} color="rgba(53, 42, 121, 1)" style={{marginTop: 6}}  />
        <InputField label={'Confirm Password'} placeholder={'*********'} secureTextEntry={true} value={pswrd2}  onChangeText={setPswrd2} />
         </View>

        <Button title="Sign Up with Email" iconName={'user-plus'} onClick={handleRegister} textColor={'white'} backgroundColor={'black'} padding={10} marginTop={5} borderColor={'black'} borderRadius={15} width={width * 0.7} height={55} accessibilityLabel="Sign up with Email" />
  
        <Text style={[styles.textEnter, { color: 'black', fontSize: 20, fontWeight: 'bold' }]}>------------</Text>

        <Button title="Continue with Phone" iconName={'mobile-phone'} onClick={() => navigation.navigate("phoneRegister")} textColor={'black'} backgroundColor={'white'} padding={10} marginTop={0} borderRadius={8} borderColor={'orange'} width={width * 0.7} height={55} accessibilityLabel="Sign up with Email" />
        <View style={[Exstyles.signContainer, {marginTop:0}]}>
              <Text style={Exstyles.signUpText}>Already have an Account   </Text>
              <Button title="SIGN IN" onClick={()=>navigation.navigate('Login')} iconName={'sign-in'} textColor={'blue'} backgroundColor={'white'} borderRadius={0} padding={0} marginTop={0} borderColor={'white'} width={width * 0.20} height={30} accessibilityLabel="Sign up to your account" />

            </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: height * 0.01,
    paddingTop: height * 0.06,
    paddingHorizontal: width * 0.05,
    backgroundColor: '#483B99',
  },
  container2: {
    width: '100%',
    flexDirection: 'column',
    backgroundColor: '#FFF',
    borderRadius: 25,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
    gap: 15,
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Aclonica-Regular',
    fontSize: width * 0.15,
    fontWeight: 'normal',
    bottom: height * 0.03,
    textAlign: 'center',
    marginTop: 15,
  },
 
  textEnter: {
    color: 'black',
    fontSize: width * 0.04,
    textAlign: 'center',
    marginTop: 0,
  },
  
});

export default SignupPage;
