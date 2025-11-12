import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, Alert, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Logo from '../assests/images/logo1.png'; 
import Footer from '../common/FooterText';
import { useNavigation } from "@react-navigation/native";
import { wp, hp } from '../common/responsive'; // Import responsive functions
import {ENDPOINTS} from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';


const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  const navigation = useNavigation();

  useEffect(() => {
    const backAction = () => {

      BackHandler.exitApp();
      return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove(); // Cleanup on unmount
  }, []);


  const handleLogin = async () => {
    setUsernameError(false);
    setPasswordError(false);

    if (username.trim() === '') {
      setUsernameError(true);
    }
    if (password.trim() === '') {
      setPasswordError(true);
    }

    if (username.trim() !== '' && password.trim() !== '') {
    
      try {
        const response = await fetch(ENDPOINTS.login, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userName: username, password: password }),
        });
        const responseData = await response.json();

        if (responseData.code == "200") {

          
          const token = responseData.responseData.token;
          await AsyncStorage.setItem('token', token); 
       
    const userId = responseData.responseData.userDetail.id
    await AsyncStorage.setItem('userId', userId); 
    navigation.navigate('Main');

          setUsername('');
          setPassword('');
    
        } else {
          if (responseData.errors) {
            setUsernameError(responseData.errors.userName || "");
            setPasswordError(responseData.errors.password || "");
            Alert.alert("Error", responseData.message);
          } else {
            Alert.alert("Error", responseData.message);
          }
        }
      } catch (error) {
        console.log("Fetch error: " + error);
        Alert.alert("Error", "An unexpected error occurred. Please try again.");
      }1
    }
  };

  const handleUsernameChange = (text) => {
    setUsername(text);
    if (text.trim() !== '') {
      setUsernameError(false);
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (text.trim() !== '') {
      setPasswordError(false);
    }
  };

  const togglePasswordVisibility = () => {
    setSecureTextEntry(!secureTextEntry);
  };

  const handleRegister = () => {
    navigation.navigate('Register');
  };

  return (
    <View style={styles.container}>
      <Image source={Logo} style={styles.logo} />
      <Text style={styles.logotitle}>PROSERVE</Text>
      <Text style={styles.title}>LOGIN</Text>
      <TextInput
        style={[styles.inputField, usernameError && styles.errorInput]}
        placeholder="Username"
         placeholderTextColor="#ff4081"
        value={username}
        onChangeText={handleUsernameChange}
        color= '#666'
      />
      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.inputField, passwordError && styles.errorInput]}
          placeholder="Password"
           placeholderTextColor="#ff4081"
          value={password}
          onChangeText={handlePasswordChange}
          autoCapitalize="none"
          secureTextEntry={secureTextEntry}
          color= '#666'
        />
        <TouchableOpacity activeOpacity={0.8} onPress={togglePasswordVisibility} style={styles.eyeIcon}>
          <Icon name={secureTextEntry ? 'eye-off' : 'eye'} size={20} color="#aaa" />
        </TouchableOpacity>
      </View>
      <Text style={styles.forgotPasswordText} onPress={() => navigation.navigate('ForgotPassword')}>Forgot Password?</Text>
      <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
      <Text style={styles.signUpText} onPress={handleRegister}>
        Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
      </Text>
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(3), // 5% padding
    backgroundColor: '#f9f9f9',
  },
  logo: {
    width: wp(35), // 50% of screen width
    height: hp(20), // 30% of screen height
    resizeMode: 'contain',
    marginBottom: hp(2), // 2% of screen height
    marginTop: hp(2), // 1% of screen height
  },
  logotitle: {
    fontSize: wp(10), // 10% of screen width
    fontWeight: 'bold',
    marginBottom: hp(2), // 2% of screen height
    color: '#323789',
    fontFamily: 'Monsterrat-italic',
  },
  title: {
    fontSize: wp(10), // 10% of screen width
    fontWeight: 'bold',
    marginBottom: hp(2), // 2% of screen height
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
  errorInput: {
    borderColor: 'pink',
    backgroundColor: '#ffe6e6',
  },
  passwordContainer: {
    position: 'relative',
    width: '100%',
  },
  eyeIcon: {
    position: 'absolute',
    right: wp(3), // 3% from right
    top: hp(4), // 2% from top
  },
  forgotPasswordText: {
    marginVertical: hp(1), // 1% of screen height
    fontSize: wp(4), // 4% of screen width
    color: '#666',
    textDecorationLine: 'underline',
    marginLeft: wp(50), // 3% from right
  },
  button: {
    height: hp(6), // 6% of screen height
    width: wp(80), // 80% of screen width
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginVertical: hp(2), // 2% of screen height
    marginTop: hp(4), // 4% of screen height
  },
  buttonText: {
    color: '#fff',
    fontSize: wp(5), // 5% of screen width
    fontWeight: 'bold',
  },
  signUpText: {
    marginTop: hp(8), // 12% of screen height
    fontSize: wp(4), // 4% of screen width
    color: '#666',
    marginBottom:hp(2)
  },
  signUpLink: {
    fontSize: wp(4), // 4% of screen width
    color: '#323789',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
