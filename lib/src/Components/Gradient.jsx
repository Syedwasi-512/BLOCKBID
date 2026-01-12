import React from "react";
import { View, StyleSheet,} from "react-native";
//const { width } = Dimensions.get('window');
import LinearGradient from 'react-native-linear-gradient';

const Gradient = () => {
  return (
    
    <LinearGradient colors={['#483B99', '#1D1551']} style={styles.container}>

    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
   // marginVertical: 10, // Vertical spacing for better separation
    flex: 1,
    //justifyContent: 'center',
    alignItems: 'center',
    height: 'auto',
    width: 'auto'// Full width of the parent container
  },
  
});

export default Gradient;