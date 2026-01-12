import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, View, TextInput } from 'react-native';
//import 'react-native-gesture-handler';

const Verification = ({ route }) => {
    const { email } = route.params;
    const [password, setPassword] = useState('');

    return (  
        <View style={styles.container}>  
          <TextInput  
            style={styles.input}  
            //placeholder="Email"  
            value={email}  
            //onChangeText={setEmail}  
          />  
          <TextInput  
            style={styles.input}  
            placeholder="Password"  
            secureTextEntry={true}  
            value={password}  
            onChangeText={setPassword}  
          />  
          <TouchableOpacity style={styles.button} >  
            <Text style={styles.buttonText}>Verify</Text>  
          </TouchableOpacity>
          
        </View>  
      );  
 };
    
const styles = StyleSheet.create({  
      container: {  
        flex: 1,  
        justifyContent: 'center',  
        alignItems: 'center',  
        backgroundColor: '#f2f2f2',  
      },  
      input: {  
        width: '80%',  
        height: 50,  
        borderWidth: 1,  
        borderColor: '#ccc',  
        borderRadius: 5,  
        paddingHorizontal: 16,  
        marginVertical: 12,  
      },  
      button: {  
        width: '80%',  
        height: 50,  
        backgroundColor: '#007AFF',  
        borderRadius: 5,  
        justifyContent: 'center',  
        alignItems: 'center',  
        marginTop: 24,  
      },  
      buttonText: {  
        color: 'white',  
        fontSize: 16,  
        fontWeight: 'bold',  
      },  
    });  

export default Verification;