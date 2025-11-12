import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { wp, hp } from '../common/responsive';
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';


const ForgotOtpScreen = () => {

    const [otp, setOtp] = useState('');
    const [otpError, setOtpError] = useState(false);
    const [userIdError, setUserIdError] = useState(false);
    const [timer, setTimer] = useState(45);
    const [isResendEnabled, setIsResendEnabled] = useState(true);
    const [hasResentCode, setHasResentCode] = useState(false);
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
    let interval = null;
    if (timer > 0 && hasResentCode) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else if (timer === 0) {
      clearInterval(interval);
      setIsResendEnabled(true); // Enable resend after timer expires
    }
    return () => clearInterval(interval);
  }, [timer, hasResentCode]);

  const handleVerify = async () => {
    setOtpError(false);
    if (otp.trim() === '') {
      setOtpError(true);
      return;
    }

    try {
      const F_user_id = await AsyncStorage.getItem('F_user_id',F_user_id);

      const response = await fetch(ENDPOINTS.verifyEmail, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: F_user_id, // Use the correct variable
          otp: otp,   // Use the correct variable
        }),
      });
      const responseData = await response.json();
      console.log(responseData);

      if (responseData.code == "200") {
        navigation.navigate('SetNewPassword')
      } else {
        if (responseData.errors) {
          setUserIdError(responseData.errors?.F_user_id || "");
          setOtpError(responseData.errors?.otp || "");
          Alert.alert("Error", responseData.message);
        } else {
          Alert.alert("Error", responseData.message);
        }
      }
    } catch (error) {
      console.log("Fetch error: " + error);
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
    }

  };

  const handleResendCode = async () => {
    // Add your resend code logic here
    Alert.alert('Code Resent', 'A new OTP has been sent to your email address.');
    setTimer(45); // Reset timer
    setIsResendEnabled(false); // Disable resend until timer expires
    setHasResentCode(true); // Indicate that the code has been resent
    setOtp(''); 

    try {
      const F_user_id = await AsyncStorage.getItem('F_user_id', F_user_id);

      const response = await fetch(ENDPOINTS.resendOtp, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: F_user_id, // Use the correct variable
        }),
      });

      const responseData = await response.json();


      if (responseData.code == "200") {
          console.log(responseData.message)
      } else {
        if (responseData.errors) {
          setUserIdError(responseData.errors?.F_user_id || "");
          Alert.alert("Error", responseData.message);
        } else {
          Alert.alert("Error", responseData.message);
        }
      }
    } catch (error) {
      console.log("Fetch error: " + error);
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity  activeOpacity={0.8} onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.infoText}>We have sent an OTP to your email address.</Text>

      <TextInput
        style={[styles.inputField , otpError && styles.errorInput]}
        placeholder="Enter OTP"
        value={otp}
         placeholderTextColor="#ff4081"
        onChangeText={(text) => {setOtp(text);
          if (text.trim() !== '') setOtpError(false);
        }}
        keyboardType="numeric"
        color= '#666'
      />

      <TouchableOpacity  activeOpacity={0.8} style={styles.button} onPress={handleVerify}>
        <Text style={styles.buttonText}>Verify</Text>
      </TouchableOpacity>

      <View style={styles.resendContainer}>
        <TouchableOpacity  activeOpacity={0.8} onPress={handleResendCode} disabled={!isResendEnabled}>
          <Text style={styles.resendText}>Resend Code {hasResentCode && timer > 0 ? `${timer}s` : ''}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: wp(3), // Responsive padding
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
    fontSize: wp(9),
    fontWeight: 'bold',
    marginBottom: hp(3),
    color: '#323789',
  },
  infoText: {
    fontSize: wp(4),
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  inputField: {
    height: hp(6),
    width: '100%',
    marginVertical: hp(2),
    paddingHorizontal: wp(5),
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: wp(5),
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  button: {
    height: hp(6),
    width: '80%',
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginTop: hp(4),
  },
  buttonText: {
    color: '#fff',
    fontSize: wp(5),
    fontWeight: 'bold',
  },
  resendContainer: {
    marginTop: hp(2),
    alignItems: 'center',
  },
  resendText: {
    fontSize: wp(4),
    color: '#ff4081',
    textDecorationLine: 'underline', // Underline the text
  },
  errorInput: {
    borderColor: 'pink',
    backgroundColor: '#ffe6e6',
  },
});

export default ForgotOtpScreen;
