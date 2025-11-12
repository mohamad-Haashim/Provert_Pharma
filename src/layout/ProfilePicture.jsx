import React, { useState } from 'react';
import { View,Text,Image,TouchableOpacity,StyleSheet,Alert,Platform,PermissionsAndroid, BackHandler} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Footer from '../common/FooterText';
import { useNavigation } from '@react-navigation/native';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../environment-url/url';

const ProfilePictureUploadScreen = () => {

  const [profilePicture, setProfilePicture] = useState(null);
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

const requestCameraPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs access to your camera to take photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED; // Return true or false
    } else if (Platform.OS === 'ios') {
      const result = await check(PERMISSIONS.IOS.CAMERA);
      if (result === RESULTS.GRANTED) {
        return true; // Permission granted
      } else {
        const requestResult = await request(PERMISSIONS.IOS.CAMERA);
        return requestResult === RESULTS.GRANTED; // Return true or false
      }
    }
  } catch (error) {
    console.warn(error);
    return false; // In case of error, return false
  }
};

const requestStoragePermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'This app needs access to your storage to download files.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED; // Return true or false
    } else if (Platform.OS === 'ios') {
      const result = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);
      if (result === RESULTS.GRANTED) {
        return true; // Permission granted
      } else {
        const requestResult = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
        return requestResult === RESULTS.GRANTED; // Return true or false
      }
    }
  } catch (error) {
    console.warn(error);
    return false; // In case of error, return false
  }
};

// Combined permission request function
const requestPermissions = async () => {
  const cameraGranted = await requestCameraPermission();
  const storageGranted = await requestStoragePermission();
  
  return cameraGranted && storageGranted; // Return true only if both are granted
};

  
  const handleChoosePhoto = async () => {
    const hasPermission = await requestPermissions();
  
    if (hasPermission) {
      Alert.alert(
        'Choose Photo From',
        'Select a method to upload your profile picture',
        [
          {
            text: 'Camera',
            onPress: () => launchCamera(
              { mediaType: 'photo', quality: 1 },
              handleImageResponse
            ),
          },
          {
            text: 'Gallery',
            onPress: () => launchImageLibrary(
              { mediaType: 'photo', quality: 1 },
              handleImageResponse
            ),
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
  

  const handleImageResponse = (response) => {
    if (response.didCancel) {
      console.log('User cancelled image picker');
    } else if (response.error) {
      console.log('ImagePicker Error: ', response.error);
    } else {
      setProfilePicture(response.assets[0]);
    }
  };

  const handleUpload = async () => {
    if (!profilePicture) {
      Alert.alert('Please select a profile picture before uploading.');
      return;
    }
    console.log('Profile picture ready for upload:', profilePicture);
    
    try {
      const user_id = await AsyncStorage.getItem('user_id');

      const formData = new FormData(); // Create a new FormData object
      formData.append('user_id', user_id); // Append the user_id
      formData.append('file', profilePicture); // Append the file (make sure 'file' is the variable holding the photo)
  console.log(formData);
      const response = await fetch(ENDPOINTS.profileUpdate,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          body: JSON.stringify({
            body: formData,
          }),  
        },
      );

   
      const responseData = await response.json();
      if (response.ok && responseData.code === "200") {
        Alert.alert("Success", "Profile picture updated successfully.");
        navigation.navigate('Login');
      } else {
        Alert.alert("Error", responseData.message || "Failed to update profile picture.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", "An error occurred while uploading the image.");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.skipButton} activeOpacity={0.8} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.skipText}>Skip</Text>
        <Icon name="arrow-forward" size={24} color="#323789" />
      </TouchableOpacity>

      <Text style={styles.title}>Set Profile Picture</Text>

      <TouchableOpacity activeOpacity={0.8} style={styles.uploadArea} onPress={handleChoosePhoto}>
        {profilePicture ? (
          <Image
            source={{ uri: profilePicture.uri }}
            style={styles.imagePreview}
          />
        ) : (
          <>
            <Icon name="camera" size={80} color="#ff4081" />
            <Text style={styles.uploadText}>
              Tap to Upload Profile Picture
            </Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.8}
        style={styles.uploadButton}
        onPress={handleUpload}
      >
        <Text style={styles.uploadButtonText}>
          Upload Profile Picture
        </Text>
      </TouchableOpacity>

      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(3),
    backgroundColor: '#f9f9f9',
  },
  backButton: {
    position: 'absolute',
    left: wp(5),
    top: wp(6),
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    marginLeft: wp(2),
    fontSize: 18,
    color: '#323789',
  },
  skipButton: {
    position: 'absolute',
    top: wp(6),
    right: wp(5),
    flexDirection: 'row',
    alignItems: 'center',
  },
  skipText: {
    fontSize: 18,
    color: '#323789',
    marginRight: wp(2),
  },
  title: {
    fontSize: wp(8),
    fontWeight: 'bold',
    color: '#323789',
    marginVertical: hp(3),
    marginTop: hp(15),
    marginBottom: hp(8),
  },
  uploadArea: {
    width: 250,
    height: 250,
    borderRadius: wp(50),
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#ff4081',
    borderWidth: 3,
    marginVertical: hp(2),
    marginBottom:hp(15)
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
    resizeMode: 'cover',
  },
  uploadText: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
  },
  uploadButton: {
    height: hp(7),
    width: wp(80),
    backgroundColor: '#ff4081',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp(10),
    marginBottom: hp(2),
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ProfilePictureUploadScreen;
