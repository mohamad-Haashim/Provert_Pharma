import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView, Modal, Alert, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Logo from '../assests/images/logo.png'; 
import { wp, hp } from '../common/responsive'; // Import responsive functions
import { useNavigation } from '@react-navigation/native';
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const CategoryScreen = () => {
    const [modalVisible, setModalVisible] = useState(false);
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [viewingSubcategory, setViewingSubcategory] = useState(false);

const navigation = useNavigation();

    useFocusEffect(
        React.useCallback(() => {
            setModalVisible(true); // Open the modal when the screen is focused
            
        }, [])
    );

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
    const fetchCategories = async () => {
      try {
        const fetchedToken = await AsyncStorage.getItem('token');
        const token = fetchedToken;

        const response = await fetch(ENDPOINTS.categoryList, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ token })
        });
        const data = await response.json();

        if (data && data.code === "200" && data.responseData) {
          const categoryList = data.responseData.categoryList.map(category => ({
            id: category.id,
            category_name: category.category_name,
          }));
          setCategories(categoryList);
        } else {
          Alert.alert("Error", "Failed to fetch categories.");
          navigation.navigate('Login');
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, [navigation]);

  const fetchSubCategories = async (categoryId) => {
    try {
      const fetchedToken = await AsyncStorage.getItem('token');
      const token = fetchedToken;
      const response = await fetch(ENDPOINTS.subcategoryList, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          category: categoryId
        })
      });

      const data = await response.json();
      if (data && data.code === "200" && data.responseData) {
        const subCategoryList = data.responseData.subCategoryList.map(subcategory => ({
          id: subcategory.id,
          sub_category_name: subcategory.sub_category_name,
        }));
        setSubcategories(subCategoryList);
      } else {
        Alert.alert("Error", "Failed to fetch subcategories.");
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };


  const toggleMenu = () => {
    if (selectedCategory) {
      setSelectedCategory(null); // Reset on close
    }
    setSelectedCategory(null);
  setViewingSubcategory(false);
  setSubcategories([]); // Clear the subcategories if needed
    setModalVisible(!modalVisible);
    navigation.navigate('Home')
  };

  const handleCategoryPress = (category) => {
    setSelectedCategory(category);
    setViewingSubcategory(true);
    fetchSubCategories(category.id); // Fetch subcategories for the selected category
  };

  const handleSubcategoryPress = (subcategory) => {
    toggleMenu(); // Close the modal
    // Navigate to ProductScreen with token, category ID, and subcategory ID
    navigation.navigate('ProductScreen', { 
      categoryId: selectedCategory.id, // Pass the selected category ID
      subcategoryId: subcategory.id, // Pass the selected subcategory ID
      categoryName: selectedCategory.category_name,
    });
  };

  const handleBackPress = () => {
    setSelectedCategory(null);
    setViewingSubcategory(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={Logo} style={styles.logo} />
        <View style={styles.iconContainer}>
          <TouchableOpacity onPress={toggleMenu} activeOpacity={0.8}>
            <Icon name="menu" size={30} color="#323789" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.userIcon} activeOpacity={0.8}>
            <Icon name="person-circle" size={30} color="#323789" 
          onPress={() => navigation.navigate('SideNavBar')}
            />
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        style={styles.searchBar}
        placeholder="Search..."
          color= '#666'
           placeholderTextColor="#ff4081"
           onFocus={() => {
            navigation.navigate('SearchScreen');
          }}
      />

      <Modal 
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={toggleMenu}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
          {viewingSubcategory ? (
              <>
                <Text style={styles.modalTitle}>{selectedCategory?.category_name}</Text>
                {subcategories.map((subcategory) => (
                  <TouchableOpacity
                    key={subcategory.id}
                    style={styles.menuItem}
                    onPress={() => handleSubcategoryPress(subcategory)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.menuText}>{subcategory.sub_category_name}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.backButton}  activeOpacity={0.8} onPress={handleBackPress}>
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                 <Text style={styles.modalTitle}>Menu</Text>
                 <ScrollView>
                 {categories.map((category) => ( // Only show the first 5 categories
              <TouchableOpacity
                key={category.id}
                style={styles.menuItem}
                activeOpacity={0.8}
                onPress={() => handleCategoryPress(category)}
              >
                <Text style={styles.menuText}>{category.category_name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
                <TouchableOpacity style={styles.closeButton} activeOpacity={0.8} onPress={toggleMenu}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
      
    </View>
  );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: wp(3),
        // backgroundColor: '#f9f9f9',
      },
      header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: hp(2),
      },
      logo: {
        width: wp(30), // Responsive width
        height: hp(10), // Responsive height
        resizeMode: 'contain',
      },
      iconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
      },
      userIcon: {
        marginLeft: wp(5),
      },
      searchBar: {
        height: hp(6),
        borderWidth: 1,
        borderColor: '#ff4081',
        borderRadius: 25,
        paddingHorizontal: wp(4),
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      },
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      width: '80%',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: wp(2), // Responsive border radius
      padding: wp(4), // Responsive padding
      alignItems: 'center',
    },
    modalTitle: {
      fontSize: wp(5), // Responsive font size
      fontWeight: 'bold',
      marginBottom: hp(2),
      color: '#666'
    },
    menuItem: {
      padding: hp(2),
      width: '100%',
    },
    menuText: {
      fontSize: 18,
      color: '#323789',
    },
    closeButton: {
      marginTop: hp(2),
      padding: hp(1),
      backgroundColor: '#ff4081',
      borderRadius: wp(2), // Responsive border radius
    },
    closeButtonText: {
      color: '#fff',
    },
  
  backButton: {
    marginTop: hp(2),
    backgroundColor: '#ff4081',
    borderRadius: wp(2), // Responsive border radius
    paddingVertical: hp(1), // Responsive padding
    paddingHorizontal: wp(4), // Responsive padding
  },
  backButtonText: {
    color: '#fff',
  },
  
  });
export default CategoryScreen;
