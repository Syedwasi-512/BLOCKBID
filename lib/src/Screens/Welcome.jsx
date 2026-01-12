import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import LinearGradient from 'react-native-linear-gradient';
import Logo from "../Components/Logo";
import Button from '../Components/Button';
import Exstyles from '../style/Exstyles';
import FIcon from 'react-native-vector-icons/FontAwesome'; // For icons like phone, lock, etc.




const { width, height } = Dimensions.get('window');

const Welcome = () => {
  const navigation = useNavigation();
  

 
  return (
    <LinearGradient colors={['#483B99', '#1D1551']} style={Exstyles.gradient}>
      <ScrollView contentContainerStyle={Exstyles.scrollContent}>
      <View style={Exstyles.mainView}>
        <View style={{marginTop: height * 0.2, alignSelf: 'center',}}>
          <Logo />
        </View>

        <View style={styles.welcomeContainer}>
        <FIcon name="gavel" size={50} color="white" />
        <Text style={[Exstyles.title, {color:'white'}]} numberOfLines={1}>
        Welcome to the App!
        </Text>
        </View>
        <Button
          title="SIGN IN"
          backgroundColor={'#483B99'}
          textColor={'white'}
          borderColor={'#FFB526'} borderRadius={15}
          padding={10}
          marginTop={50}
          width={width * 0.40} height={50}
          onClick={() => navigation.navigate("Login")}
        />
        <Button
          title="SIGN UP"
          backgroundColor={'#fff'}
          textColor={'#483B99'}
          borderColor={'#FFB526'} borderRadius={15}
          padding={10}
          marginTop={30}
          width={width * 0.40} height={50}
          onClick={() => navigation.navigate("Signup")}
        />
        <Button
           title="Continue as a Guest"
           textColor={'#FFFFFF'}
           borderColor={'#1D1560'} borderRadius={15}
           padding={10}
           marginTop={75}
           width={width * 0.60} height={50}
           onClick={() => navigation.navigate("HomeP", {isGuest : true})}
        />
        <Text style={styles.footerText}>Auction Powered By Blockchain Technology</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  footerText: {
    marginTop: height * 0.08,  // Adjusting for larger screens
    fontSize: width * 0.04,  // Responsive font size
    fontFamily: 'Inika',
    fontWeight: '400',
    color: 'white',
    textAlign: 'center',
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
});

export default Welcome;
