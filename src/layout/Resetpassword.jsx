import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, BackHandler,ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import header from '../assests/images/header.png'; 

const ResetPassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secureTextEntryCurrent, setSecureTextEntryCurrent] = useState(true);
  const [secureTextEntryNew, setSecureTextEntryNew] = useState(true);
  const [secureTextEntryConfirm, setSecureTextEntryConfirm] = useState(true);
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

  const handleSubmit = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match!');
      return;
    }

    try {
      const fetchedToken = await AsyncStorage.getItem('token');
      const response = await fetch(ENDPOINTS.resetPassword, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: fetchedToken,
          currentPassword: currentPassword,
          newPassword: newPassword,
          confirmNewPassword: confirmPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Your password has been updated!');
        navigation.goBack(); // Navigate back or to another screen
      } else {
        Alert.alert('Error', data.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Network error. Please try again later.');
    }
  };

  return (
    <View >
      <View >
      <ImageBackground source={header} style={styles.backgroundImage}>
      <TouchableOpacity  activeOpacity={0.8} onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={wp(5)} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      </ImageBackground>
      </View>
      <View style={styles.innercontainer}>
      <Text style={styles.title}>Reset Password</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="Current Password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry={secureTextEntryCurrent}
          color="#666"
          placeholderTextColor="#ff4081"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          activeOpacity={0.8} 
          onPress={() => setSecureTextEntryCurrent(!secureTextEntryCurrent)}
        >
          <Icon name={secureTextEntryCurrent ? "eye-off" : "eye"} size={wp(5)} color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.8}  style={styles.forgotPassword} onPress={() => navigation.navigate('ForgotPassword')}>
        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
      </TouchableOpacity>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={secureTextEntryNew}
          color="#666"
          placeholderTextColor="#ff4081"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          activeOpacity={0.8} 
          onPress={() => setSecureTextEntryNew(!secureTextEntryNew)}
        >
          <Icon name={secureTextEntryNew ? "eye-off" : "eye"} size={wp(5)} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={secureTextEntryConfirm}
          color="#666"
          placeholderTextColor="#ff4081"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          activeOpacity={0.8} 
          onPress={() => setSecureTextEntryConfirm(!secureTextEntryConfirm)}
        >
          <Icon name={secureTextEntryConfirm ? "eye-off" : "eye"} size={wp(5)} color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.8}  style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(0), // Responsive padding
    backgroundColor: 'red',
    // backgroundColor: '#fcf5ff',
    // marginBottom:wp(90)
  },
  innercontainer: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(5), // Responsive padding
    // backgroundColor: 'red',
    backgroundColor: '#fcf5ff',
    // marginBottom:wp(90)
  },
  backButton: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    left: wp(5), // Responsive positioning
    top: hp(4), // Responsive positioning
  },
  backText: {
    marginLeft: wp(2), // Responsive margin
    fontSize: wp(4.5), // Responsive font size
    color: '#323789',
    fontWeight:"bold"
  },
  title: {
    fontSize: wp(8), // Responsive font size
    fontWeight: 'bold',
    marginBottom: hp(2), // Responsive margin
    color: '#323789',
  },
  inputContainer: {
    width: '100%',
    position: 'relative',
    marginVertical: hp(2), // Responsive margin
  },
  inputField: {
    height: hp(6), // Responsive height
    width: '100%',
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
  eyeIcon: {
    position: 'absolute',
    right: wp(5), // Responsive positioning
    top: hp(1.5), // Responsive positioning
  },
  forgotPassword: {
    alignSelf: 'flex-start', // Align to the left
    marginLeft: wp(55), // Responsive left margin
  },
  forgotPasswordText: {
    fontSize: wp(4), // 4% of screen width
    color: '#666',
    textDecorationLine: 'underline',
  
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
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
  },
});

export default ResetPassword;
