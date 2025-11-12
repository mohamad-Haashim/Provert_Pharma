import React, {useState} from 'react';
import {View, Text, Image, StyleSheet, useWindowDimensions, ImageBackground} from 'react-native';
import Logo from '../assests/images/signupVector.png';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useNavigation } from "@react-navigation/native";
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { TouchableOpacity } from 'react-native-gesture-handler'; 
import Footer from "../common/FooterText";
import PhoneInput from '../components/PhoneInput';
import BackButton from '../components/BackButton';

const CreateCustomer = () => {

  const [password, setPassword] = useState('');
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone]  = useState('');
  const [selected, setSelected] = useState('+91');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('+1'); 

  const [fullnameError, setFullnameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const navigation=useNavigation();

  const customer = async () => {

    setFullnameError("");
    setPasswordError("");
    setEmailError("");
    setPhoneError("");
    
    let valid = true;

    if (!password.trim()) {
      setPasswordError("Password is required");
      valid = false;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters long");
      valid = false;
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError("Password must include at least one uppercase letter");
      valid = false;
    } else if (!/[a-z]/.test(password)) {
      setPasswordError("Password must include at least one lowercase letter");
      valid = false;
    } else if (!/[0-9]/.test(password)) {
      setPasswordError("Password must include at least one digit");
      valid = false;
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setPasswordError("Password must include at least one special character");
      valid = false;
    }
    
    if (!fullname.trim()) {
      setFullnameError("Fullname is required");
      valid = false;
    } 

    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    } else if (!/^[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      setEmailError("Invalid email format");
      valid = false;
    }
    
    if (!phone.trim()) {
      setPhoneError("Phone Number is required");
      valid = false;
    } else if (!/^\d{10,12}$/.test(phone)) {
      setPhoneError("Invalid phone number");
      valid = false;
    }

    if (!valid) return;

    try {
      const response = await fetch(
        'http://192.168.0.106/product_delivery_api/api/customer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userData:{
              full_name: fullname,
              password: password,
              email_id: email,
              phone: `${countryCode}${phone}`,
            }
           
          }),
        
        },
      );

      const responseData = await response.json();
      console.log(responseData);
      if (responseData.apiStatus.code == "200") {
        console.log(userData)
        Alert.alert("Registration Successfull", responseData.apiStatus.message);
      } else {
        Alert.alert("Error", responseData.apiStatus.message);
        console.log("error");
      }
    } catch (error) {
      console.log("fetch error" + error);
    }
  };

  const {height} = useWindowDimensions();

  return (
    <View style={styles.container}>
<BackButton/>
      <ImageBackground
        source={Logo}
        style={[styles.logo, {height: height * 0.3}]}
        resizeMode="contain"
      />
      <Text style={styles.text}>Create account</Text>
      <CustomInput
        placeholder="Full Name"
        value={fullname}
        setValue={setFullname}
        iconName='user'
      />
     {fullnameError ? <Text style={styles.errorText}>{fullnameError}</Text> : null}

      <CustomInput
        placeholder="Password"
        value={password}
        setValue={setPassword}
        secureTextEntry
        iconName='lock'

      />
     {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

      <CustomInput placeholder="Email" value={email} setValue={setEmail} iconNamees='mail' />
      {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
       
      <PhoneInput
        phone={phone}
        setPhone={setPhone}
        placeholder="Phone"
        countryCode={countryCode}
        setCountryCode={setCountryCode}
      />
     {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

     <TouchableOpacity activeOpacity={0.8}>
      <Text style={styles.create} onPress={customer}>Create</Text>
      <CustomButton onPress={customer} style={styles.create}/>
      </TouchableOpacity>

      <View style={styles.footerConainter}>
        <Text style={styles.footerText}>
          ------ or Sign Up using ------
        </Text>
      <View style={styles.socialContainer}>
      <TouchableOpacity activeOpacity={0.8}>
        <Entypo name={"facebook-with-circle"} size={30} color={"#419873"} style={styles.socialIcon} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.8}>
        <FontAwesome6 name={"x-twitter"} size={30}  color={"#419873"} style={styles.socialIcon} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.8}>
        <AntDesign name={"google"} size={30} color={"#419873"} style={styles.socialIcon} />
        </TouchableOpacity>
      </View> 
      </View>
      <Footer/>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: "#F5F5F5",
    backgroundColor: "white"
  },
  logo: {
    width: '150%',
    maxWidth: 300,
    maxHeight: 170,
    marginTop: 10,

  },
  errorText: {
    color: 'red',
    fontSize: 12,
    left:70,
    marginTop:-5,
  },
  text: {
    // fontFamily: 'Montserrat-SemiBold',
    color:"#419873",
    fontSize: 28,
    marginTop: 120,
    marginLeft: 120,
    marginBottom: 10,
  },
  icon:{
    fontSize:25,
    position:'relative',
    top:50,
    left:10,
  },
  create:{
    fontWeight:'bold',
    fontSize:25,
    marginTop:30,
    color:'black',
    left:237,
  },
  footerText:{
    color: "#262626",
    fontSize: 17,
    textAlign: "center",
    marginTop:-24,
  },
  socialContainer:{
    display:"flex",
    flexDirection:"row",
    justifyContent: "center"
  },
  socialIcon:{
    backgroundColor:"white",
    elevation: 10,
    margin: 10,
    padding:5,
    borderRadius:50
  },
    footerConainter:{ 
    marginTop:-15
  },
 phonecontainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    borderRadius: 20,
    elevation: 10,
    width: '77%',
    height: 50,
    alignItems: 'center',
    position: 'relative',
    paddingLeft: 10, // Adjusted padding to reduce space
  }, 
  phone: {
    flex: 1,
    borderWidth: 0,
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    paddingLeft: 20, 
    fontSize: 16,
  },
  countryCode: {
    height: '100%',
    borderWidth: 0,
    borderRadius: 20,
    paddingHorizontal: 20, 
    justifyContent: 'center',
    left:25
  }, search: {
    backgroundColor: 'white',
    height: '100%',
    borderWidth: 0,
    borderRadius: 20,
  },
  dropdown: {
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255, 0.9)',
    borderWidth: 0,
    marginTop: 10,
  },
  icon: {
    position: 'absolute',
    fontSize: 20,
    left: 5,
    paddingHorizontal: 15,
  },
  phonecontainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
});

export default CreateCustomer;
