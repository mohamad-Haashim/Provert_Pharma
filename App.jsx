import { StyleSheet, View,SafeAreaView, ActivityIndicator, Dimensions } from 'react-native';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Login from './src/login/login';
import Register from './src/Register/register';
import Home from './src/layout/Home';
import VerifyEmail from './src/layout/VerifyEmail';
import ForgotPassword from './src/layout/ForgotPassword';
import SetNewPassword from './src/layout/SetNewPassword';
import ResetPassword from './src/layout/Resetpassword';
import SideNavBar from './src/layout/SideNavBar';
import ProfilePictureUploadScreen from './src/layout/ProfilePicture';
import ProductScreen from './src/layout/product';
import EditProfileScreen from './src/layout/EditProfile';
import ForgotOtpScreen from './src/layout/ForgotOtp';
import EnterEmail from './src/layout/ChangeEmail';
import NewEmail from './src/layout/NewEmail';
import ChangeMailOtp from './src/layout/ChangeMailOtp';
import SearchScreen from './src/layout/SearchScreen';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons'; // For Ionicons icons
import CategoryScreen from './src/layout/CategoryScreen';
import { LoadingProvider } from './src/common/LoadingContext';
import {wp, hp} from './src/common/responsive'
import DosageCalculator from './src/layout/DosageCalculator';
import NewsEvents from './src/layout/NewsEvents';


const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const { width } = Dimensions.get('window');




const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);


  
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        setIsLoggedIn(!!token); 
      } catch (error) {
        console.error("Error checking login status: ", error);
      } finally {
        setLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  const setLoginState = async (token) => {
    try {
      if (token) {
        await AsyncStorage.setItem('token', token);
        setIsLoggedIn(true);
    
      } else {
        await AsyncStorage.removeItem('token');
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error("Error during token management: ", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isLoggedIn ? "Main" : "Login"} 
        screenOptions={{ headerShown: false }}
      >
        {/* {isLoggedIn ? ( */}
          <>
            {/* Bottom Tab Navigator for Authenticated Users */}
            <Stack.Screen name="Main" component={BottomTabNavigator} />
            <Stack.Screen name="ProductScreen" component={ProductScreen} />
            <Stack.Screen name="SideNavBar" component={SideNavBar} />
            <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
            <Stack.Screen name="ForgotOtpScreen" component={ForgotOtpScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPassword} />
            <Stack.Screen name="SetNewPassword" component={SetNewPassword} />
            <Stack.Screen name="SearchScreen" component={SearchScreen} />
            <Stack.Screen name="EnterEmail" component={EnterEmail} />
            <Stack.Screen name="NewEmail" component={NewEmail} />
            <Stack.Screen name="ChangeMailOtp" component={ChangeMailOtp} />
            <Stack.Screen name="DosageCalculator" component={DosageCalculator} />
            <Stack.Screen name="Newevents" component={NewsEvents} />
          </>
        {/* ) : ( */}
          <>
            {/* Screens for Non-Logged-In Users */}
            <Stack.Screen name="Login">
              {(props) => <Login {...props} onLogin={setLoginState} />}
            </Stack.Screen>
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="VerifyEmail" component={VerifyEmail} />
            <Stack.Screen
              name="ProfilePictureUploadScreen"
              component={ProfilePictureUploadScreen}
            />
          </>
        {/* )} */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
const BottomTabNavigator = () => (
  <SafeAreaView style={styles.safeArea}>
  <Tab.Navigator
    initialRouteName="Home"
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ color, size, focused }) => {
        let iconName;
        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home';
          return <Ionicons name={iconName} size={size} color={color} />;
        }  else if (route.name === 'Search') {
          iconName = focused ? 'search-sharp' : 'search-sharp'; // Update icon name
          return <Ionicons name={iconName} size={size} color={color} />;
        }  else if (route.name === 'Dosage Calc') {
          iconName = focused ? 'calculator' : 'calculator'; // Update icon name
          return <Ionicons name={iconName} size={size} color={color} />;
        }
        else if (route.name === 'Account') {
          iconName = focused ? 'person' : 'person'; // Update icon name
          return <Ionicons name={iconName} size={size} color={color} />;
        }
      },
      tabBarActiveTintColor: '#323789',
      tabBarInactiveTintColor: '#9fada3',
      tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' },
      tabBarStyle: [
        {
          display: 'flex',
          backgroundColor: '#fff',
          borderTopColor: '#ddd',
          borderTopWidth: 1,
          height: 52,
          elevation: 10,
        },
        null,
      ],
    })}
  >
    <Tab.Screen name="Home" component={Home} />
    <Tab.Screen name="Search" component={SearchScreen} />
    <Tab.Screen name="Dosage Calc" component={DosageCalculator} />
    <Tab.Screen name="Account" component={SideNavBar} />

  </Tab.Navigator>
  </SafeAreaView>
);

export default App;

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingBottom: hp(8), 
  },
  safeArea: {
    flex: 1,
  },
});
