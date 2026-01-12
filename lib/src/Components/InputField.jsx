import React, { useState } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import FIcon from 'react-native-vector-icons/FontAwesome'; // Correctly import Ionicons

const { width } = Dimensions.get('window');

const InputField = ({ 
  label, 
  placeholder, 
  secureTextEntry = false,  
  keyboardType, 
  autoComplete,  
  value, 
  onChangeText ,
  editable = true
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);  // Toggle the state
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, secureTextEntry && styles.inputWithIcon]}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry && !showPassword}  // Hide text based on secureTextEntry and showPassword
          placeholderTextColor="rgba(136, 136, 136, 0.5)"
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={toggleShowPassword} style={styles.iconContainer}>
            <FIcon 
              name={showPassword ? 'eye-slash' : 'eye'}  // Correct Ionicons eye icon names
              size={20} 
              color="rgba(53, 42, 121, 1)" 
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5, 
    width: '100%', 
  },
  label: {
    fontFamily: "Poppins",
    marginBottom: 5, 
    fontSize: width * 0.040, 
    fontWeight: '500', 
    color: 'rgba(53, 42, 121, 1)',
  },
  inputContainer: {
    position: 'relative', 
    width: '100%', 
  },
  input: {
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 1)", 
    color: 'rgba(0, 0, 0, 1)',
    letterSpacing: 0.3,
    paddingHorizontal: 15, 
    paddingVertical: 4, 
    fontFamily: "Poppins",
    fontSize: width * 0.045, 
    borderWidth: 1, 
    borderColor: 'rgba(200, 200, 200, 1)', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 1, 
  },
  inputWithIcon: {
    paddingRight: 40,  // Add space for the icon
  },
  iconContainer: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -12 }],  // Center the icon vertically
  },
});

export default InputField;
