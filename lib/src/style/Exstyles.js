
import { StyleSheet, Dimensions } from "react-native";
const { width, height } = Dimensions.get('window');
export default Exstyles = StyleSheet.create ({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        //paddingLeft: 20,
        backgroundColor: '#483B99',
      },
      whiteContainer: {
        backgroundColor: 'white',
        width: width * 0.8, // 90% of screen width
        paddingVertical: 40,
        borderRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5, // Shadow for Android
        justifyContent: 'center',
        alignItems: 'center',
      },
      scrollContent: {
        alignItems: 'center',
       // paddingHorizontal: width * 0.1,
        gap: 15,
        flexGrow: 1,
      },
      mainView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        //padding: 10,
      },
      signContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: 'center',
        marginTop: 20,
      },
      signUpLink: {
        fontFamily: "Poppins",
        fontSize: width * 0.035, // Responsive font size
        color: 'rgba(53, 42, 121, 1)',
        fontWeight: "600",
      },
      signUpText: {
        fontFamily: "Poppins",
        fontSize: width * 0.04, // Responsive font size
        color: "rgba(136, 136, 136, 1)",
      },
      gradient: {
        flex: 1,
        alignItems:'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        //height: 'auto'
      },
      title: {
        color: 'black',
       // fontSize: width * 0.04,
        textAlign: 'center',
        marginTop: 0,
        fontSize: width * 0.05,
        fontFamily: 'Inter_18pt-Black',
        fontWeight: '600', 
        marginTop:20
      },
      ViewForm: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
      },
      formFields: {
        width: '80%',
        marginTop: 5,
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
});