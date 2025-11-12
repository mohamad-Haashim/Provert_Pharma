import {React, useState, useEffect} from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView,BackHandler,ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Footer from '../common/FooterText';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../environment-url/url';
import header from '../assests/images/header.png'; 


const SideNavBar = () => {
  const [userDetails, setUserDetails] = useState(null);
const navigation = useNavigation();

const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";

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
  const fetchUserDetails = async () => {
    try {
     
      const userId = await AsyncStorage.getItem('userId'); // Retrieve user ID
      const token = await AsyncStorage.getItem('token'); // Retrieve token

      const response = await fetch(`${ENDPOINTS.userDetails}${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token
      }),
      });

     const data = await response.json();
     if (data && data.code === "200" && data.responseData) {
      const userData = {
        id: data.responseData.id, // Assuming user ID is available
        name: data.responseData.name,
        email: data.responseData.email_id,
        image: data.responseData.ImageData 
          ? `${BASE_URL}${data.responseData.ImageData.path}${data.responseData.ImageData.altered_file_name}` 
          : null
          
      };

      setUserDetails(userData);
        } else {
          console.error(data.message);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchUserDetails();
  }, []);


  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      const response = await fetch(ENDPOINTS.logout, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        throw new Error('Failed to logout');
      }

      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('userId');
      navigation.navigate('Login');
    } catch (error) {
      console.error(error);
    }
  };




  return (
    <View style={styles.container}>
      
      <View>
      <ImageBackground source={header} style={styles.backgroundImage}>
      <TouchableOpacity activeOpacity={0.8}  onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={wp(5)} color="#323789" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      </ImageBackground>
      </View>
      <View style={styles.innercontainer}>
      <View style={styles.profileContainer}>
      <View style={styles.profilePicture}>
        {userDetails?.image ? (
          <Image source={{ uri: userDetails?.image }} style={styles.image} />
        ) : (
          <Text style={styles.placeholderText}>
            {userDetails?.name.charAt(0).toUpperCase()}
          </Text>
        )}
      </View>
    <View style={styles.nameContainer}>
      <Text style={styles.fullName}>{userDetails?.name}</Text>
      <Text style={styles.email}>{userDetails?.email}</Text>
        </View>
      </View>
      </View>

      <ScrollView style={styles.menuContainer}>
        <TouchableOpacity activeOpacity={0.8} style={styles.menuItem} onPress={() => navigation.navigate('EditProfileScreen')}>
          <Icon name="person" size={wp(5)} color="#323789" />
          <Text style={styles.menuText}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity  activeOpacity={0.8}  style={styles.menuItem} onPress={() => navigation.navigate('ResetPassword')}>
          <Icon name="lock-closed" size={wp(5)} color="#323789" />
          <Text style={styles.menuText}>Reset Password</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8}  style={styles.menuItem} onPress={handleLogout}>
          <Icon name="log-out" size={wp(5)} color="#323789" />
          <Text style={styles.menuText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
      
      <Footer />
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(0), // Use responsive width for padding
    backgroundColor: '#fcf5ff',
  },
  innercontainer: {
    // flex: 1,
    padding: wp(5), // Use responsive width for padding
    // backgroundColor: '#f9f9f9',
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1),
    // marginTop: hp(10),
  },
  
  profilePicture: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    marginRight: wp(5),
    borderColor: '#323789',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff', // Only visible when image is not loaded
  },
  
  image: {
    width: '100%', // Make the image take full width and height of the container
    height: '100%',
    borderRadius: wp(10),
  },
  
  placeholderText: {
    fontSize: wp(12), // Adjust size for visibility
    color: '#323789',
    fontWeight: 'bold',
  },
   
  nameContainer: {
    flex: 1,
  },
  fullName: {
    fontSize: wp(5), // Use responsive width for font size
    fontWeight: 'bold',
    color: '#323789',
    marginBottom: hp(1), // Use responsive height for margin
  },
  email: {
    fontSize: wp(4), // Use responsive width for font size
    color: '#666',
  },
  menuContainer: {
    flex: 1,
    marginTop: hp(3), // Use responsive height for margin
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2), // Use responsive height for padding
    paddingHorizontal: wp(3), // Use responsive width for padding
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    color:"#323789"
  },
  menuText: {
    fontSize: wp(4.5), // Use responsive width for font size
    marginLeft: wp(3), // Use responsive width for margin
    color: '#323789',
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
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
    
  },
});

export default SideNavBar;
