import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    padding: width * 0.03, // Responsive padding
    backgroundColor: '#fff',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    bottom: height * 0.05, // Responsive vertical positioning
    color: '#000',
    fontFamily: 'Poppins',
    fontSize: width * 0.08, // Responsive font size
    fontWeight: 'bold',
    letterSpacing: width * 0.0015, // Responsive letter spacing
  },
  imageTouchable: {
    width: width * 0.3, // Responsive width
    height: width * 0.3, // Responsive height (keeping it square)
    borderRadius: (width * 0.3) / 2, // Fully rounded
    backgroundColor: 'lightgray',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    bottom: height * 0.02, // Responsive vertical positioning
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: (width * 0.3) / 2, // Fully rounded
  },
  label: {
    fontFamily: "Poppins",
    marginBottom: 5, 
    fontSize: width * 0.040, 
    fontWeight: '500', 
    color: 'rgba(53, 42, 121, 1)',
  },
  textInput: {
    width: width * 0.75, // Responsive width
    height: height * 0.07, // Responsive height
    paddingLeft: width * 0.04, // Responsive padding
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    fontFamily: 'Poppins',
    fontSize: width * 0.045, // Responsive font size
    fontWeight: '800',
    letterSpacing: width * 0.001, // Responsive letter spacing
    marginBottom: height * 0.015, // Responsive margin
  },
  textInputPlaceholder: {
    color: '#a3a3a3',
    fontFamily: 'Poppins',
    fontSize: width * 0.045, // Responsive font size
    fontWeight: '600',
    letterSpacing: width * 0.001, // Responsive letter spacing
  },
  dateInputContainer: {
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 1)", 
    color: 'rgba(0, 0, 0, 1)',
  
    borderWidth: 1, 
    borderColor: 'rgba(200, 200, 200, 1)', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 1, 
  },
  dateInput: {
    width: '100%',
    //height: '100%',
  // paddingLeft: width * 0.015, // Responsive padding
   // top: height * 0.015, // Responsive top positioning
    //borderRadius: 10,
    paddingHorizontal: 5, 
    paddingVertical: 6, 
    fontFamily: "Poppins",
    fontSize: width * 0.045, 
   // fontFamily: 'Roboto',
    //fontSize: width * 0.045, // Responsive font size
    fontWeight: '400',
    letterSpacing: 0.3,// Responsive letter spacing
    color: 'black',
  },
  dateIcon: {
    position: 'absolute',
    right: width * 0.04, // Responsive right positioning
    width: width * 0.06, // Responsive icon size
    height: width * 0.06, // Responsive icon size
    tintColor: 'black',
    transform: [{ translateY: height * -0.015 }], // Responsive translation
  },
  nextBut: {
    width: width * 0.50, // Responsive width
    //padding: height * 0.02, // Responsive padding
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginTop: height * 0.05, // Responsive margin
    height: height * 0.06,
    marginBottom: height * 0.02,
  },
  gradient: {
    width: '100%',
    height: height * 0.06, // Responsive height
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  nextButText: {
    color: '#FFF',
    fontFamily: 'Poppins',
    fontSize: width * 0.055, // Responsive font size
    fontWeight: '600',
    lineHeight: height * 0.03, // Responsive line height
  },
});

export default styles;
