import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { wp, hp } from '../common/responsive'; // Import responsive functions

const Footer = () => {

    const openWebsite = () => {
        Linking.openURL('https://www.hermonsolutions.com/'); 
      };


  return (

      <View style={styles.poweredContainer}>
        <TouchableOpacity onPress={openWebsite} activeOpacity={0.8}>
          <Text style={styles.footerLink}>
            © Powered by <Text style={styles.underline} >HS</Text> <Text>All rights reserved.</Text>
          </Text>
        </TouchableOpacity>
      </View>

  );
};

const styles = StyleSheet.create({
    poweredContainer: {
    flex: 1,
    justifyContent: 'flex-end', 
  },
  footerLink: {
    textAlign: 'center',
    color: 'gray', 
  },
  underline: {
    textDecorationLine: 'underline',
  },
});

export default Footer;
