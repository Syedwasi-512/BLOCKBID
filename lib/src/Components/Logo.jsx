import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
const { width } = Dimensions.get('window');

const Logo = () => {
  return (
   <View style={styles.container}>
    {/*   <View style={styles.smallLogo}>
        <Text style={styles.smallLogoText}>BB</Text>
      </View>
      */}
      <View style={styles.largeLogo}>
        <Text style={styles.largeLogoText}>BB</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  smallLogo: {
    borderRadius: width * 0.06, // Responsive border radius
    alignItems: 'center',
    justifyContent: 'center',
    width: width * 0.10, // 15% of screen width
    height: width * 0.10, // Keep it square
    padding: 3,
    borderWidth: 1,
    borderColor: "rgba(52, 167, 81, 1)",
    backgroundColor: 'rgba(255, 255, 255, 1)',
  },
  smallLogoText: {
    fontFamily: 'CaveatBrush-Regular',
    color: 'rgba(53, 42, 121, 1)',
    fontSize: width * 0.06, // Responsive font size
  },
  largeLogo: {
    borderRadius: width * 0.10, // Responsive border radius
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "rgba(255, 255, 255, 1)",
    marginTop: 0,
    width: width * 0.25, // 30% of screen width
    height: width * 0.25, // Keep it square
    padding: 4,
    borderWidth: 4,
    borderColor: '#483B99',
  },
  largeLogoText: {
    fontFamily: 'CaveatBrush-Regular',
    color: 'rgba(53, 42, 121, 1)',
    fontSize: width * 0.18, // Responsive font size
  },
});

export default Logo;
