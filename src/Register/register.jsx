import React, { useState } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Logo from '../assests/images/logo1.png';
import { useNavigation } from '@react-navigation/native';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
  
  const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullNameError, setFullNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);
  const [secureTextEntryPassword, setSecureTextEntryPassword] = useState(true);
  const [secureTextEntryConfirm, setSecureTextEntryConfirm] = useState(true);
  const navigation = useNavigation();

  const handleRegister = async () => {
    // Reset error states
    setFullNameError(false);
    setEmailError(false);
    setPhoneError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);

    // Validate inputs
    let valid = true;

    if (fullName.trim() === '') {
      setFullNameError(true);
      valid = false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() === '' || !emailPattern.test(email)) {
      setEmailError(true);
      valid = false;
    }
    if (phone.trim() === '' || phone.length < 7 || phone.length > 15) {
      setPhoneError(true);
      valid = false;
    }    
    if (password.trim() === '' || password.length < 6) {
      setPasswordError(true);
      valid = false;
    }
    if (confirmPassword.trim() === '') {
      setConfirmPasswordError(true);
      valid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError(true);
      valid = false;
    }
    
    if (!valid) return;

    try {
      const response = await fetch(ENDPOINTS.register,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            password: password,
            confirmPassword: confirmPassword,
            emailId: email,
            phone: phone,  
          }),  
        },
      );

      const responseData = await response.json();
      if (responseData.code == "200") {
        const user_id = responseData.responseData.user_id;
    await AsyncStorage.setItem('userId', JSON.stringify(user_id)); 

        navigation.navigate('VerifyEmail');
      } else {
        Alert.alert("Error", responseData.message);
      }
    } catch (error) {
      console.log("fetch error: " + error);
    }
  };

  const togglePasswordVisibility = () => {
    setSecureTextEntryPassword(!secureTextEntryPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setSecureTextEntryConfirm(!secureTextEntryConfirm);
  };

  const getInputStyle = (error) => ({
    ...styles.inputField,
    borderColor: error ? 'pink' : '#ff4081',
    backgroundColor: error ? '#ffe6e6' : '#fff',
  });

  return (
    <View style={styles.container}>
      <Image source={Logo} style={styles.logo} />
      <Text style={styles.title}>SIGN UP</Text>

      <TextInput
        style={getInputStyle(fullNameError)}
        placeholder="Full Name"
         placeholderTextColor="#ff4081"
        value={fullName}
        color= '#666'
        onChangeText={(text) => {
          setFullName(text);
          if (text.trim() !== '') setFullNameError(false);
        }}
      />
      <TextInput
        style={getInputStyle(emailError)}
        placeholder="Email Address"
        value={email}
         placeholderTextColor="#ff4081"
        onChangeText={(text) => {
          setEmail(text);
          if (text.trim() !== '') setEmailError(false);
        }}
        keyboardType="email-address"
        color= '#666'
        autoCapitalize="none"

      />
      <TextInput
        style={getInputStyle(phoneError)}
        placeholder="Phone"
         placeholderTextColor="#ff4081"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          if (text.trim() !== '') setPhoneError(false);
        }}
        keyboardType="phone-pad"
        color= '#666'

      />
      <View style={styles.passwordContainer}>
        <TextInput
          style={getInputStyle(passwordError)}
          placeholder="Password"
           placeholderTextColor="#ff4081"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (text.trim() !== '') setPasswordError(false);
          }}
          secureTextEntry={secureTextEntryPassword}
          color= '#666'

        />
        <TouchableOpacity activeOpacity={0.8} onPress={togglePasswordVisibility} style={styles.eyeIcon}>
          <Icon name={secureTextEntryPassword ? 'eye-off' : 'eye'} size={20} color="#aaa" />
        </TouchableOpacity>
      </View>
      <View style={styles.passwordContainer}>
        <TextInput
          style={getInputStyle(confirmPasswordError)}
          placeholder="Confirm Password"
           placeholderTextColor="#ff4081"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (text.trim() !== '') setConfirmPasswordError(false);
          }}
          secureTextEntry={secureTextEntryConfirm}
          color= '#666'

        />
        <TouchableOpacity activeOpacity={0.8} onPress={toggleConfirmPasswordVisibility} style={styles.eyeIcon}>
          <Icon name={secureTextEntryConfirm ? 'eye-off' : 'eye'} size={20} color="#aaa" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.8} style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
      <Text style={styles.signInText} onPress={() => navigation.navigate('Login')}>
        Already have an account? <Text style={styles.signInLink}>Sign In</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(3), // Responsive padding
    backgroundColor: '#f9f9f9',
  },
  logo: {
    width: wp(50), // Responsive width
    height: hp(20), // Responsive height
    resizeMode: 'contain',
    marginBottom: hp(1), // Responsive margin
    marginTop: hp(2),
  },
  title: {
    fontSize: wp(10), // Responsive font size
    fontWeight: 'bold',
    marginBottom: hp(1), // Responsive margin
    color: '#323789',
    fontFamily: 'Monsterrat-italic',
  },
  inputField: {
    height: hp(6), // 6% of screen height
    width: '100%',
    marginVertical: hp(2), // 2% of screen height
    paddingHorizontal: wp(5), // 5% of screen width
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: 25,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  passwordContainer: {
    position: 'relative',
    width: '100%',
  },
  eyeIcon: {
    position: 'absolute',
    right: wp(3), // Responsive right margin
    top: hp(4), // Responsive top margin
  },
  button: {
    height: hp(6), // Responsive height
    width: wp(80), // Responsive width
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginVertical: hp(2), // Responsive margin
    marginTop: hp(3), // Responsive margin
    marginBottom: wp(2)
  },
  buttonText: {
    color: '#fff',
    fontSize: wp(5), // Responsive font size
    fontWeight: 'bold',
  },
  signInText: {
    marginTop: hp(1), // Responsive margin
    fontSize: wp(4), // Responsive font size
    color: '#666',
  },
  signInLink: {
    fontSize: wp(4), // Responsive font size
    color: '#323789',
    textDecorationLine: 'underline',
    marginBottom: hp(2), // Responsive margin
  },
});

export default Register;
