import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, TextInput,BackHandler, Alert,ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Make sure to import AsyncStorage
import { ENDPOINTS } from '../environment-url/url';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { PermissionsAndroid } from 'react-native';
import header from '../assests/images/header.png'; 


const EditProfileScreen = () => {
  const [userDetails, setUserDetails] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [editingInput, setEditingInput] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const navigation = useNavigation();

const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";


useEffect(() => {
  const onBackPress = () => {
    navigation.goBack(); 
    return true; 
  };

  // Add event listener for back press
  const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

  // Cleanup event listener on unmount
  return () => backHandler.remove();
}, [navigation]);


const requestCameraPermission = async () => {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message: 'This app needs access to your camera to take pictures.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.warn(error);
    return false;
  }
};

const requestStoragePermission = async () => {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Storage Permission',
        message: 'This app needs access to your storage to select images.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.warn(error);
    return false;
  }
};

const handleChoosePhoto = async () => {
  const cameraPermission = await requestCameraPermission();
  const storagePermission = await requestStoragePermission();

  if (cameraPermission && storagePermission) {
    Alert.alert(
      'Choose Photo From',
      'Select a method to upload your profile picture',
      [
        {
          text: 'Camera',
          onPress: () => launchCamera({ mediaType: 'photo', quality: 1 }, handleImageResponse),
        },
        {
          text: 'Gallery',
          onPress: () => launchImageLibrary({ mediaType: 'photo', quality: 1 }, handleImageResponse),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  }
};

const handleImageResponse = async (response) => {
  if (response.didCancel) {
    console.log('User cancelled image picker');
  } else if (response.error) {
    console.log('ImagePicker Error: ', response.error);
  } else {
    const file = {
      uri: response.assets[0].uri,
      type: response.assets[0].type,
      name: response.assets[0].fileName,
    };

    // Upload the image along with user_id
    await handleUpload(file);
  }
};

const handleUpload = async (file) => {
  if (userDetails) {
    try {
      const userId = userDetails.id; // Get the user ID from userDetails
      const token = await AsyncStorage.getItem('token'); // Retrieve token

      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('file', file);

      const response = await fetch(ENDPOINTS.profileUpdate, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const responseData = await response.json();
      if (responseData.code === "200") {
        Alert.alert("Success", "Profile picture updated successfully!");
      } else {
        Alert.alert("Error", responseData.message || "Failed to update profile picture.");
      }
    } catch (error) {
      console.error("Error uploading profile picture:", error.message);
      Alert.alert("Error", "Failed to upload profile picture.");
    }
  }
};


  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId'); // Retrieve user ID
        const token = await AsyncStorage.getItem('token'); // Retrieve token

        const response = await fetch(`${ENDPOINTS.userDetails}${userId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user details');
        }

        const data = await response.json();
        if (data && data.code === "200" && data.responseData) {
          const userData = {
            id: data.responseData.id,
            name: data.responseData.name,
            email: data.responseData.email_id,
            image: data.responseData.ImageData 
          ? `${BASE_URL}${data.responseData.ImageData.path}${data.responseData.ImageData.altered_file_name}` 
          : null,
            phone: data.responseData.phone,
          };
          setUserDetails(userData);
          setFullName(userData.name);
          setEmail(userData.email);
          setPhoneNumber(userData.phone);
        } else {
          console.error(data.message);
        }
      } catch (error) {
        console.error("Error fetching user details:", error.message);
      }
    };

    fetchUserDetails();
  }, []);

  useEffect(() => {
    const hasChanges = fullName !== userDetails?.name || email !== userDetails?.email || phoneNumber !== userDetails?.phone;
    setIsDirty(hasChanges);
  }, [fullName, email, phoneNumber, userDetails]);

  const handleSave = async () => {
    if (userDetails) {
      try {
        const userId = userDetails.id; // Get the user ID from userDetails
        const token = await AsyncStorage.getItem('token'); // Retrieve token
        let successMessage = ''; // Variable to hold the success message
  
        // Update full name if it has changed
        if (fullName !== userDetails.name) {
          const nameResponse = await fetch(ENDPOINTS.updateName, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              token: token,
              name: fullName,
            }),
          });
  
          const nameData = await nameResponse.json();
          console.log("Update Name Response:", nameData);
  
          if (nameData.code === "200") {
            successMessage = "Full Name saved successfully!";
          } else {
            Alert.alert("Failed", nameData.message || "Failed to update Full Name!");
          }
        }
  
        // Update phone number if it has changed
        if (phoneNumber !== userDetails.phone) {
          const phoneResponse = await fetch(ENDPOINTS.updatePhone, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              token: token,
              phoneNumber: phoneNumber,
            }),
          });
  
          const phoneData = await phoneResponse.json();
          if (phoneData.code === "200") {
            successMessage = successMessage ? successMessage + " Also, Phone Number saved successfully!" : "Phone Number saved successfully!";
          } else {
            Alert.alert("Error", "Failed to update Phone Number.");
          }
        }
  
        // Show the success message if there's any
        if (successMessage) {
          Alert.alert("Success", successMessage);
          setIsDirty(false); // Reset the dirty flag after successful save
        }
  
      } catch (error) {
        console.error("Error updating user details:", error.message);
        Alert.alert("Error", "Failed to save changes.");
      }
    }
  };
  

  useFocusEffect(
    React.useCallback(() => {
      const unsubscribe = navigation.addListener('beforeRemove', (e) => {
        if (!isDirty) {
          return; // Allow navigation
        }

        e.preventDefault();

        Alert.alert(
          'Discard changes?',
          'You have unsaved changes. Are you sure you want to leave?',
          [
            { text: "Don't leave", style: 'cancel', onPress: () => {} },
            { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
          ]
        );
      });

      return unsubscribe;
    }, [navigation, isDirty])
  );

  const handleFocus = (inputName) => {
    if (isDirty && editingInput !== inputName) {
      Alert.alert(
        'Unsaved changes',
        'Please save or discard your changes before switching inputs.',
        [{ text: 'OK' }]
      );
    } else {
      setEditingInput(inputName);
    }
  };

  const isInputDisabled = (inputName) => {
    return isDirty && editingInput !== inputName;
  };

  return (
    <View style={styles.container}>
      <ImageBackground source={header} style={styles.backgroundImage}>
      <View style={styles.header}>
         
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={wp(6)} color="#323789" />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Profile</Text>
       
      </View>
      </ImageBackground>
      <View style={styles.innercontainer}>
      <TouchableOpacity activeOpacity={0.8} onPress={handleChoosePhoto} style={styles.profilePictureContainer}>
        <View style={styles.profilePictureWrapper}>
        {userDetails?.image ? (
            <Image source={{ uri: userDetails.image }} style={styles.profilePicture} />
          ) : (
            <View style={styles.placeholderContainer}>
              <Icon name="camera" size={wp(10)} color="#999" />
              <Text style={styles.placeholderText}>Upload Profile</Text>
            </View>
          )}
          <Icon name="pencil" size={wp(6)} color="#fff" style={styles.editIcon} />
        </View>
      </TouchableOpacity>

      <View style={styles.inputTable}>
        <View style={styles.inputRow}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={[styles.input, { color: fullName ? '#000' : '#ff4081' }]} 
            placeholder="Full Name"
            value={fullName}
         placeholderTextColor="#ff4081"

            onChangeText={setFullName}
            onFocus={() => handleFocus('fullName')}
            editable={!isInputDisabled('fullName')}
          />
        </View>
        <View style={styles.inputRow}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={[styles.input, { color: fullName ? '#000' : '#ff4081' }]} 
            placeholder="Email"
         placeholderTextColor="#ff4081"

            value={email}
            onFocus={() => {
              navigation.navigate('EnterEmail', { currentEmail: email });
            }}
            editable={!isInputDisabled('email')}
          />
        </View>
        <View style={styles.inputRow}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={[styles.input, { color: fullName ? '#000' : '#ff4081' }]} 
            placeholder="Phone Number"
            value={phoneNumber}
         placeholderTextColor="#ff4081"

            onChangeText={setPhoneNumber}
            onFocus={() => handleFocus('phoneNumber')}
            editable={!isInputDisabled('phoneNumber')}
          />
        </View>
      </View>

      {isDirty && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(0),
    // backgroundColor: '#f9f9f9',
    backgroundColor: '#fcf5ff',
  },
  innercontainer: {
    // flex: 1,
    padding: wp(3),
    // backgroundColor: '#f9f9f9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    // paddingVertical: hp(2),
    // paddingHorizontal: wp(2),
    // marginBottom: hp(2),
    padding: wp(3),
  },
  backButton: {
    marginRight: wp(3),
  },
  title: {
    fontSize: wp(5),
    color: '#323789',
    fontWeight: 'bold',
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginBottom: hp(2),
  },
  profilePictureWrapper: {
    width: wp(30),
    height: wp(30),
    borderRadius: wp(15),
    borderWidth: 2,
    borderColor: '#ff4081',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  profilePicture: {
    width: '100%',
    height: '100%',
    borderRadius: wp(15),
  },
  editIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#ff4081',
    borderRadius: 25,
    padding: 5,
  },
  inputTable: {
    width: '100%',
    marginBottom: hp(2),
  },
  inputRow: {
    marginBottom: hp(2),
    marginTop: hp(1),
  },
  label: {
    fontSize: wp(4),
    color: '#323789',
    fontWeight: 'bold',
    marginBottom: hp(1),
  },
  input: {
    height: hp(6),
    fontSize: wp(4),
    paddingHorizontal: wp(5),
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
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    height: hp(6),
    width: wp(80),
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginVertical: hp(2),
  },
  saveButtonText: {
    color: '#fff',
    fontSize: wp(5),
  },
  placeholderContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0', // Light gray background for the placeholder
    borderRadius: wp(15),
  },
  placeholderText: {
    color: '#999',
    fontSize: wp(3),
    textAlign: 'center',
  },
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
  },
});

export default EditProfileScreen;
