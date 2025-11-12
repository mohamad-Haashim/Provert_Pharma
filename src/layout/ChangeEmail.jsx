import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { ENDPOINTS } from '../environment-url/url';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EnterEmail = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

const navigation = useNavigation();

useEffect(() => {
  // Function to handle back press
  const onBackPress = () => {
    // Here you can use your navigation logic to go back
    navigation.goBack(); // Adjust this according to your navigation setup
    return true; // Prevent default back action
  };

  // Add event listener for back press
  const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

  // Cleanup event listener on unmount
  return () => backHandler.remove();
}, [navigation]);

useEffect(() => {
  setEmail('');
  setEmailError('');
}, []);

const handleEmailChange = (text) => {
  setEmail(text);
  if (text.trim() !== '') {
    setEmailError(false);
  }
};

  const handleSubmit = async () => {

    setEmailError(false);
    let valid = true;

    if (email.trim() === '') {
      setEmailError(true);
      valid = false;
    }

    if (!valid) return;
    try {
        const fetchedToken = await AsyncStorage.getItem('token');
        const token = fetchedToken;
      const response = await fetch(ENDPOINTS.changeEmail, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: token,
            old_email_id: email }),
      });

      const data = await response.json();
    

      if (response.ok) {
        Alert.alert('Email Submitted', 'Check your email for OTP');
        navigation.navigate('ChangeMailOtp')
      } else {
        Alert.alert('Error', data.message || 'Something went wrong, please try again.');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Please check your internet connection and try again.');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.8}  onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={wp(5)} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      
      <Text style={styles.title}>Enter Email Address</Text>
      <Text style={styles.infoText}>Enter the email address associated with your account.</Text>

      <TextInput
        style={[styles.inputField, emailError && styles.errorInput]}
        placeholder="Enter your email"
        value={email}
        onChangeText={handleEmailChange}
        keyboardType="email-address"
        autoCapitalize="none"
        color="#666"
        placeholderTextColor="#ff4081"
      />

      <TouchableOpacity activeOpacity={0.8}  style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Send Code</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(5), // Responsive padding
    backgroundColor: '#f9f9f9',
  },
  errorInput: {
    borderColor: 'pink',
    backgroundColor: '#ffe6e6',
  },
  backButton: {
    position: 'absolute',
    left: wp(5), // Responsive positioning
    top: hp(5), // Responsive positioning
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    marginLeft: wp(2), // Responsive margin
    fontSize: wp(4.5), // Responsive font size
    color: '#323789',
  },
  title: {
    fontSize: wp(8), // Responsive font size
    fontWeight: 'bold',
    marginBottom: hp(2), // Responsive margin
    color: '#323789',
  },
  infoText: {
    fontSize: wp(4), // Responsive font size
    color: '#666',
    marginBottom: hp(3), // Responsive margin
    textAlign: 'center',
  },
  inputField: {
    height: hp(6), // Responsive height
    width: '100%',
    marginVertical: hp(2), // Responsive margin
    paddingHorizontal: wp(5), // Responsive padding
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: hp(3), // Responsive border radius
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  button: {
    height: hp(6), // Responsive height
    width: '80%',
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(3), // Responsive border radius
    marginTop: hp(3), // Responsive margin
  },
  buttonText: {
    color: '#fff',
    fontSize: wp(5), // Responsive font size
    fontWeight: 'bold',
  },
});

export default EnterEmail;
