import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../environment-url/url';

const SetNewPassword = ({ navigation }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [secureTextEntryConfirm, setSecureTextEntryConfirm] = useState(true);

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
       const F_user_id = await AsyncStorage.getItem('F_user_id', F_user_id);

      const response = await fetch(ENDPOINTS.resetPassword, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: F_user_id,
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
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={wp(5)} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      
      <Text style={styles.title}>Enter New Password</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="New Password"
          value={newPassword}
          onChangeText={(text) => setNewPassword(text)}
          secureTextEntry={secureTextEntry}
           color= '#666'
           placeholderTextColor="#ff4081"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setSecureTextEntry(!secureTextEntry)}
        >
          <Icon name={secureTextEntry ? "eye-off" : "eye"} size={wp(5)} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={(text) => setConfirmPassword(text)}
          secureTextEntry={secureTextEntryConfirm}
           color= '#666'
           placeholderTextColor="#ff4081"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setSecureTextEntryConfirm(!secureTextEntryConfirm)}
        >
          <Icon name={secureTextEntryConfirm ? "eye-off" : "eye"} size={wp(5)} color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(5), // Use responsive width for padding
    backgroundColor: '#f9f9f9',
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
  },
  title: {
    fontSize: wp(8), // Use responsive width for font size
    fontWeight: 'bold',
    marginBottom: hp(3), // Use responsive height for margin
    color: '#323789',
  },
  inputContainer: {
    width: '100%',
    position: 'relative',
    marginVertical: hp(2), // Use responsive height for margin
  },
  inputField: {
    height: hp(6), // Use responsive height for input height
    width: '100%',
    paddingHorizontal: wp(5), // Use responsive width for padding
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: hp(3), // Use responsive height for border radius
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eyeIcon: {
    position: 'absolute',
    right: wp(5), // Use responsive width for positioning
    top: hp(1.5), // Use responsive height for positioning
  },
  button: {
    height: hp(6), // Use responsive height for button height
    width: '80%',
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(3), // Use responsive height for border radius
    marginTop: hp(3), // Use responsive height for margin
  },
  buttonText: {
    color: '#fff',
    fontSize: wp(5), // Use responsive width for font size
    fontWeight: 'bold',
  },
});

export default SetNewPassword;
