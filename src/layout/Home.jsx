import React, { useState, useEffect,useRef,useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,ImageBackground,ToastAndroid, Image, ScrollView, Modal, Alert, BackHandler, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Logo from '../assests/images/logo.png'; 
import Logo3 from '../assests/images/logo3.png'; 
import header from '../assests/images/header.png'; 
import { WebView } from 'react-native-webview';
import { wp, hp } from '../common/responsive'; 
import { useNavigation } from '@react-navigation/native';
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HTMLView from 'react-native-htmlview';
import { useFocusEffect } from '@react-navigation/native';
import { useLoading } from '../common/LoadingContext'; // Import the loading co
import card1 from '../assests/images/card1.png'
import card2 from '../assests/images/card2.png'
import card3 from '../assests/images/card3.png'
import card4 from '../assests/images/card4.png'
import chicken from '../assests/images/chickens.png'
import Blur from '../assests/images/blur.png'
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Octicons from 'react-native-vector-icons/Octicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';


const Home = () => {
  const [token] = useState(null); // State to hold token
  const [modalVisible, setModalVisible] = useState(false);
  const [Popup, setPopup] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [subcategorieshome, setSubcategorieshome] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [viewingSubcategory, setViewingSubcategory] = useState(false);
  const [viewingSubcategoryhome, setviewingSubcategoryhome] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading ] = useState(false);
  const [filterOptions, setFilterOptions] = useState([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedProductType, setSelectedProductType] = useState(null);

  const backPressTime = useRef(0);

const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";

 
  const navigation = useNavigation();

  const handledosagecal = () => {
    navigation.navigate("DosageCalculator");
  }
  const handleprofile = () => {
    navigation.navigate("Account");
  }
  const handleNewsEvent = () => {
    navigation.navigate("Newevents");
  }
  // const handleproduct = () => {
  //   navigation.navigate("ProductScreen");
  // }
  const handleCategory = () => {
    navigation.navigate("Category");
  }

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        const currentTime = new Date().getTime();
        
        if (backPressTime.current && currentTime - backPressTime.current < 2000) {
          Alert.alert(
            'Exit App',
            'Are you sure you want to exit the app?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'OK', onPress: () => BackHandler.exitApp() },
            ],
            { cancelable: false }
          );
          return true;
        }

        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        backPressTime.current = currentTime;
        
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => backHandler.remove();
    }, [])
  );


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
        body: JSON.stringify({ token 
        }) 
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
        navigation.navigate('Login')
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  fetchCategories();
}, [token]);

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
        category: categoryId // Include category ID in the request
      })
    });

    const data = await response.json();
    if (data && data.code === "200" && data.responseData) {
      const subCategoryList = data.responseData.subCategoryList.map(subcategory => ({
        id: subcategory.id,
        sub_category_name: subcategory.sub_category_name,
      }));
      setSubcategories(subCategoryList);
      setSubcategorieshome(subcategorieshome);
    } else {
      Alert.alert("Error", "Failed to fetch subcategories.");
    }
  } catch (error) {
    console.error('Error fetching subcategories:', error);
  }
};

const fetchFilterOptions = async () => {
  try {
    const fetchedToken = await AsyncStorage.getItem('token');
    const token = fetchedToken;
    const response = await fetch(ENDPOINTS.filterList, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    const data = await response.json();
    if (data && data.code === "200" && data.responseData) {
      const options = data.responseData.productTypeList.map(option => ({
        id: option.id,
        name: option.product_type,
      }));
      setFilterOptions(options);
    } else {
      Alert.alert("Error", "Failed to fetch filter options.");
    }
  } catch (error) {
    console.error('Error fetching filter options:', error);
  }
};



  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        const response = await fetch(ENDPOINTS.newsList, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });
    
        const data = await response.json();
    
    
    if (data && data.responseData && data.responseData.eventList) {
      const formattedNews = data.responseData.eventList.map(item => {
        // Get additional images specific to the current event
        const additionalImages = item.additional_images ? item.additional_images.map(img => ({
          id: img.image_id, // Ensure `image_id` exists in your data
          image_url: `${BASE_URL}${img.path}${img.altered_file_name}`, // Ensure these properties exist
          image_description: img.image_description || '', // Provide a default if this is undefined
        })) : [];

    
            return {
              id: item.id,
              title: item.title,
              subTitle: item.sub_title,
              date: item.date,
              image: `${BASE_URL}${item.main_image.path}${item.main_image.altered_file_name}`,
              description: item.description,
              youtubeUrl: item.youtube_url,
              place: item.place,
              additional_images: additionalImages,
            };
          });
          setNewsData(formattedNews);
        } else if (data && data.message) {
          Alert.alert("Error", data.message); // Display any error message returned by the API
        } else {
          Alert.alert("Error", "Unexpected response format.");
        }
      } catch (error) {
        console.error('Error fetching news data:', error);
      }
    };
    fetchNewsData();
  }, [navigation]); // Add navigation to dependencies

  const toggleMenu = () => {
    if (selectedCategory) {
      setSelectedCategory(null); // Reset on close
    }
    setSelectedCategory(null);
  setViewingSubcategory(false);
  setviewingSubcategoryhome(false);
  setSubcategories([]); // Clear the subcategories if needed
  setSubcategorieshome([]); // Clear the subcategories if needed
    setModalVisible(!modalVisible);
    // setPopup(!Popup);
  };
    const toggleMenuhome = () => {
      if (selectedCategory) {
        setSelectedCategory(null); // Reset on close
      }
      setSelectedCategory(null);
    setViewingSubcategory(false);
    setviewingSubcategoryhome(false);
    setSubcategories([]); // Clear the subcategories if needed
    setSubcategorieshome([]); // Clear the subcategories if needed
      // setModalVisible(!modalVisible);
      setPopup(!Popup);
    };

  const handleCategoryPress = (category) => {
    setSelectedCategory(category);
    setViewingSubcategory(true);
    setviewingSubcategoryhome(true);
    setModalVisible(true);
    setPopup(true);
    fetchSubCategories(category.id); // Fetch subcategories for the selected category
  };
  const handleCategoryPresshome = (category) => {
    setSelectedCategory(category);
    setViewingSubcategory(true);
    setviewingSubcategoryhome(true);
    setModalVisible(true);
    setPopup(true);
    fetchSubCategories(category.id); // Fetch subcategories for the selected category
  };

  const handleSubcategoryPress = (subcategory) => {
    toggleMenu(); // Close the modal
    toggleMenuhome(); // Close the modal
    // Navigate to ProductScreen with token, category ID, and subcategory ID
    navigation.navigate('ProductScreen', { 
      categoryId: selectedCategory.id, // Pass the selected category ID
      subcategoryId: subcategory.id, // Pass the selected subcategory ID
      categoryName: selectedCategory.category_name,
    });
  };
  const handleSubcategoryPresshome = (subcategory) => {
    // toggleMenu(); // Close the modal
    toggleMenuhome(); // Close the modal
    // Navigate to ProductScreen with token, category ID, and subcategory ID
    navigation.navigate('ProductScreen', { 
      categoryId: selectedCategory.id, // Pass the selected category ID
      subcategoryId: subcategory.id, // Pass the selected subcategory ID
      categoryName: selectedCategory.category_name,
    });
  };


  const handleAlbumIconPress = async () => {
    await fetchFilterOptions(); // Fetch the options when the icon is pressed
    setFilterModalVisible(true); // Show the filter options modal
  };
  const handleProductTypePress = (productType) => {
    setSelectedProductType(productType);
    setFilterModalVisible(false); // Close the filter modal
    navigation.navigate('ProductScreen', { 
      productTypeId: productType.id, // Pass the selected product type ID
      productTypeName: productType.name // Pass the product type name
    });
  };
  

  const handleBackPress = () => {
    setViewingSubcategory(false);  // Hide subcategory view in the navbar
    setviewingSubcategoryhome(false); // Hide subcategory view in home
    setSelectedCategory(null); // Reset selected category
  
    // Optional: Close modals if needed
    setModalVisible(false); 
    setPopup(false);
  };

  const handleReadMorePress = (news) => {
    setSelectedNews(news);
  };

  const handleBackToNewsList = () => {
    setSelectedNews(null);
  };




  useFocusEffect(
    React.useCallback(() => {
      setLoading(true); // Show loading indicator
      
      // Simulate a loading delay for demonstration
      const timer = setTimeout(() => {
        setLoading(false); // Hide loading after delay
      }, 100); // Adjust this duration as needed

      return () => clearTimeout(timer); // Clean up timer on unmount
    }, [setLoading])
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  // Find the selected news
  return (
    <View style={styles.container}>
      <ImageBackground source={header} style={styles.backgroundImage}>
     <View style={styles.header}>
    <View style={styles.headerContent}>
      {/* Logo */}
      <Image source={Logo} style={styles.logo} />
      {/* Icons */}
      <View style={styles.iconContainer}>
        {/* Uncomment this if you need a menu button */}
        {/* <TouchableOpacity onPress={toggleMenu} activeOpacity={0.8}>
          <Icon name="menu" size={30} color="#323789" />
        </TouchableOpacity> */}

        {/* User Profile Icon */}
        <TouchableOpacity style={styles.userIcon} onPress={() => navigation.navigate('SideNavBar')} activeOpacity={0.8}>
          <Icon name="person-circle" size={30} color="#323789" />
        </TouchableOpacity>
      </View>
    </View>
 
</View>
</ImageBackground>
      

      {/* <TextInput
        style={styles.searchBar}
        placeholder="Search..."
          color= '#666'
           placeholderTextColor="#ff4081"
           onFocus={() => {
            navigation.navigate('SearchScreen');
          }}
      /> */}

      {selectedNews ? (
        // Display selected news
        <ScrollView contentContainerStyle={styles.newsDetailContainer}>
          <Text style={styles.contentText}>{selectedNews.title}</Text>
          <Text style={styles.subtitleText}>{selectedNews.subTitle}</Text>
          <Text style={styles.dateText}>{selectedNews.date}</Text>
          <Image 
            source={{ uri: selectedNews.image }}
            style={styles.newsDetailImage} 
            resizeMode="contain" 
          />
           <HTMLView 
            value={selectedNews.description}
            stylesheet={htmlStyles} 
          />

          
 {selectedNews.additional_images && selectedNews.additional_images.length > 0 && (
            <View style={styles.additionalImagesContainer}>
              {selectedNews.additional_images.map((image) => (
                <View key={image.id} style={styles.imageContainer}>
                  <Image 
                    source={{ uri: image.image_url }} 
                    style={styles.additionalImage} 
                    resizeMode="contain" 
                  />

               <HTMLView 
            value={image.image_description}
            stylesheet={htmlStyles} 
          />
                </View>
              ))}
            </View>
)}

{selectedNews.youtubeUrl && (
  <View style={styles.videoCard}>
    <Text style={styles.videoText}>Watch Video</Text>
    
    <WebView 
  source={{ uri: `https://www.youtube.com/embed/${selectedNews.youtubeUrl}?autoplay=1&controls=1` }} 
  style={styles.videoPlayer} 
  javaScriptEnabled={true}
  domStorageEnabled={true}
  allowsInlineMediaPlayback={true}
  mediaPlaybackRequiresUserAction={false} 
  onError={(syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.warn('WebView error: ', nativeEvent);
  }}
  onHttpError={(syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.warn('HTTP error: ', nativeEvent);
  }}
/>

  </View>
)}




          
          <Text style={styles.dateText}>Location: {selectedNews.place}</Text>

          <TouchableOpacity style={styles.backToHomeButton} activeOpacity={0.8} onPress={handleBackToNewsList}>
            <Text style={styles.backToHomeButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        // Display news list
        <ScrollView>
          {/* <Text style={styles.menu}>Proserve</Text> */}
          <Image source={Logo3} style={styles.logo3} />
          <View style={styles.ImageBackground}>
          <Image source={Logo3} style={styles.henbackgroundImage}/>
          <View style={styles.overlay} />
          <View style={styles.cardcontent}>
            
            <>
              {viewingSubcategoryhome ? ( 
                <>
                <Modal
                  animationType="slide"
                  transparent={true}
                  visible={Popup}
                  onRequestClose={toggleMenuhome}
                >
                  {/* <Text style={styles.modalTitle}>{selectedCategory?.category_name}</Text> */}
                  
                  {subcategorieshome.map((subcategory) => (
                    <TouchableOpacity
                      key={subcategory.id}
                      style={styles.menuItem}
                      onPress={() => handleSubcategoryPresshome(subcategory)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.menuText}>{subcategory.sub_category_name}</Text>
                    </TouchableOpacity>
                  ))}
                  </Modal>
                </>
              ) : (
                categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    activeOpacity={0.9}
                    onPress={() => handleCategoryPresshome(category)}
                  >
                    <ImageBackground
                      source={card3}
                      style={styles.card}
                      imageStyle={{ borderRadius: 20 }}
                    >
                      {category.category_name === "BLU NOVA" ? (
                      <Ionicons name="fish-outline" size={30} color="#fff" />
                    ) : category.category_name === "AVI NOVA" ? (
                      <Image source={chicken} style={{ width: 50, height: 40, resizeMode: 'contain', tintColor: '#fff',}} />
                    ) : (
                      <MaterialIcons name="category" size={30} color="#fff" /> // Default icon
                    )}
                    <Text style={styles.cardtext}>{category.category_name}</Text>
                    </ImageBackground>
                  </TouchableOpacity>
                ))
              )}
            </>
            {/* <TouchableOpacity activeOpacity={0.8} onPress={handleProductTypePress}>
              <ImageBackground source={card4} style={styles.card} imageStyle={{ borderRadius: 20 }}
            >
            <FontAwesome name="briefcase" size={35} color="#fff"/>
              <Text style={styles.cardtext}>Product</Text>
            </ImageBackground>
            </TouchableOpacity> */}

            <TouchableOpacity activeOpacity={0.9} onPress={handledosagecal}>
          <ImageBackground source={card1} style={styles.card} imageStyle={{ borderRadius: 20 }} >
            <Entypo name="calculator" size={30} color="#fff"/>
              <Text style={styles.dosagecardtext}>Dosage </Text>
              <Text style={styles.calculatorcardtext}>Calculator</Text>
              </ImageBackground>
              </TouchableOpacity >
            
            
           
            <TouchableOpacity activeOpacity={0.9} onPress={handleNewsEvent}>
            <ImageBackground 
              source={card2} 
              style={[styles.newscard, styles.centerCard]} // Apply additional styles only for this card
              imageStyle={{ borderRadius: 20 }}
            >
              <MaterialIcons name="emoji-events" size={30} color="#fff"/>
              <Text style={styles.cardtext}>News & Events</Text>
            </ImageBackground>
          </TouchableOpacity>
          
          {/* <TouchableOpacity activeOpacity={0.9} onPress={handleprofile}>
              <ImageBackground source={card2} style={styles.card} imageStyle={{ borderRadius: 20 }}
            >
            <MaterialCommunityIcons name="account-tie-hat" size={30} color="#fff"/>
              <Text style={styles.cardtext}>My Account</Text>
            </ImageBackground>
            </TouchableOpacity> */}
            {/* </View> */}
            </View> 
            {/* </ImageBackground> */}
            </View>
            {/* <View style={styles.newsContainer}>
          <Text style={styles.contentText}>News & Events</Text>
          <View style={styles.newsGrid}>
            {newsData.map((news) => (
              
              <View key={news.id} style={styles.newsItem}>
                <Image source={{ uri: news.image }} style={styles.newsImage} />
                <View style={styles.newsTextContainer}>
                  <Text style={styles.newsTitle} numberOfLines={2} ellipsizeMode="tail">
                    {news.title}
                  </Text>
                  <TouchableOpacity activeOpacity={0.8}
                    style={styles.readMoreButton}
                    onPress={() => handleReadMorePress(news)}
                  >
                    <Text style={styles.readMoreText}>Read More</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
            ))}
          </View>
          </View> */}
          
        </ScrollView>
      )}


      {/* Modal for Menu */}
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={toggleMenu}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
          {viewingSubcategory ? (
              <>
                <Text style={styles.modalTitle}>{selectedCategory?.category_name}</Text>
                <ScrollView 
                  showsVerticalScrollIndicator={false} 
                  showsHorizontalScrollIndicator={false}
                >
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
                </ScrollView>
                <TouchableOpacity style={styles.backButton}  activeOpacity={0.8} onPress={handleBackPress}>
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                 <Text style={styles.modalTitle}>Menu</Text>
                 
                 {categories.map((category) => ( 
              <TouchableOpacity
                key={category.id}
                style={styles.menuItem}
                activeOpacity={0.8}
                onPress={() => handleCategoryPress(category)}
              >
                <Text style={styles.menuText}>{category.category_name}</Text>
              </TouchableOpacity>
            ))}
          {/* </ScrollView> */}
                <TouchableOpacity style={styles.closeButton} activeOpacity={0.8} onPress={handleBackPress}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
  animationType="slide"
  transparent={true}
  visible={filterModalVisible}
  onRequestClose={() => setFilterModalVisible(false)}
>
  <View style={styles.modalContainer}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Filters</Text>
      <ScrollView>
        {filterOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => handleProductTypePress(option)}
          >
            <Text style={styles.menuText}>{option.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity style={styles.closeButton} activeOpacity={0.8} onPress={() => setFilterModalVisible(false)}>
        <Text style={styles.closeButtonText}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>



    </View>
  );
};


const htmlStyles = StyleSheet.create({
  p: {
    width: wp(90), 
    color: '#666',
  },
  ul: {
    width: wp(85), 
    color: '#666',
  },
  h3: {
    width: wp(100), 
    color: '#666',
  },
  h4: {
    width: wp(100), 
    color: '#666',
  },
  strong: {
    fontSize: wp(4),
    color: '#000', 
  },
 
});


const styles = StyleSheet.create({
  container: {
    flex: 1,
    // padding: wp(1),
    // backgroundColor: '#f9f9f9',
    backgroundColor: '#fcf5ff',
    
    
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  header: {
    // flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // marginBottom: hp(4),
    // backgroundColor:"#d1b2f0",
    // width:wp(100),
    // padding:wp(1),
    borderRadius:10
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "90%", // Keeps content properly aligned
    
  },
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
    
  },
  logo: {
    width: wp(30), // Responsive width
    height: hp(10), // Responsive height
    resizeMode: 'contain',
  },
  logo3: {
    marginTop:wp(3),
    width: wp(50), // Responsive width
    height: hp(10), // Responsive height
    resizeMode: 'contain',
    alignSelf:"center"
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
    // marginLeft: wp(5),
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
  contentText: {
    marginTop: hp(1),
    fontSize: wp(5.5), // Responsive font size
    color: '#323789',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  newsContainer: {
    // marginBottom: hp(10),
  },
  newsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  newsItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: wp(3), // Responsive padding
    marginBottom: hp(2),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  newsImage: {
    width: '100%',
    height: hp(17), // Responsive height
    borderRadius: wp(1), // Responsive border radius
    marginBottom: hp(1),
  },
  newsTextContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  newsTitle: {
    fontSize: 16,
    color: '#323789',
    marginBottom: hp(1),
  },
  readMoreButton: {
    marginTop: 5,
    backgroundColor: '#ff4081',
    borderRadius: 5,
    paddingVertical: hp(1), // Responsive padding
    paddingHorizontal: wp(2), // Responsive padding
    alignSelf: 'flex-end',
  },
  readMoreText: {
    color: '#fff',
  },

  newsDetailContainer: {
    marginTop: hp(3),
    padding: 0,
    margin:0,
  },
  newsDetailImage: {
    width: '100%',
    height: hp(30), // Responsive height
    borderRadius: wp(5), // Responsive border radius
    marginBottom: hp(2),
  },
  newsDetailContent: {
    fontFamily: "montserrat-regular",
    textAlign: "center",
    fontSize: wp(4), // Responsive font size
    color: '#323789',
    marginBottom: hp(1),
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: wp(2), // Responsive border radius
    padding: wp(15), // Responsive padding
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
  additionalImagesContainer: {
    marginTop: hp(2),
    width:"100%",
    flexDirection: 'row', // Arrange images in a row
    flexWrap: 'wrap', // Allow wrapping
    justifyContent: 'center', // Center the images
  },
  imageContainer: {
    width: '100%', // Adjust as necessary for layout
    margin: '1%',
    alignItems: 'center',  
  },
  additionalImage: {
    width: '100%',
    height: hp(30), // Responsive height
    borderRadius: 5, // Responsive border radius
  },
  image_description: {
    marginTop: hp(1),
    marginBottom: hp(1),
    fontSize: wp(4), // Responsive font size
    textAlign: 'center',
    color: '#666'
  },
  videoCard: {
    width:"100%",
    borderRadius: 8,
    backgroundColor: '#f9f9f9', // Light background
    padding: wp(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2, // For Android shadow
  },
  videoText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: hp(1),
  },
  videoPlayer: {
    height: 200, // Adjust height as needed
    width: '100%',
    borderRadius: 8,
  },
  subtitleText:{
    color: '#666',
    fontWeight:'bold',
    fontSize: 20,
  },
  dateText:{
    marginTop: hp(1),
    marginBottom: hp(2),
    fontWeight: 'bold',
    fontSize: wp(4), // Responsive font size
    color: '#666',
  },
  backToHomeButton:{
    width:"50%",
    marginLeft: wp(25), // Responsive margin
    marginBottom: hp(6),
    marginTop: hp(2),
    padding: hp(1), // Responsive padding
    backgroundColor: '#ff4081',
    borderRadius: wp(5), // Responsive border radius
  },
  backToHomeButtonText:{
    justifyContent: 'center',
    color: '#fff',
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: wp(4), // Responsive font size
    color: '#666',
    marginBottom: hp(1),
  },
  imageDescriptionText: {
    fontSize: wp(3.5),
    color: '#888',
    marginVertical: hp(1),
  },
  ImageBackground:{
    backgroundColor:"#ffe8ff",
    padding:wp(1),
    elevation:7,
    // width:wp(95),
    marginTop:hp(1),
    justifyContent:"center",
    alignContent:"center",
    alignItems:"center"
  },
  cardcontent:{
    padding: hp(4),
    width:wp(95),
    // paddingTop:hp(1),
    alignSelf:"center",
    marginTop:wp(6),
    flexDirection:"row",
    flexWrap:"wrap",
    justifyContent:"space-between",
    alignItems:"center",
    // backgroundColor:"#ffe8ff",
    // backgroundColor:"#ffe8ff",
    // elevation:7,
    borderRadius:12,
  },
  card:{
    width: wp(30),
    padding: hp(2),
    height:hp(16),
    // backgroundColor:"#f2f2f2",
    borderRadius:10,
    elevation:7,
    alignItems: "center",
    paddingTop:hp(4),
    marginBottom: hp(1),
    resizeMode: 'contain',
    marginTop:hp(2)
  },
  newscard:{
    width: wp(30),
    padding: hp(2),
    height:hp(16),
    // backgroundColor:"#f2f2f2",
    borderRadius:10,
    elevation:7,
    alignSelf: "center",
    paddingTop:hp(4),
    marginBottom: hp(1),
    resizeMode: 'contain',
    marginTop:hp(2),
    // marginLeft:wp(25)
  },
  centerCard: {
    justifyContent: "center",  
    alignItems: "center",      
    // paddingTop: 0, 
    alignSelf:"center"
  },
  cardtext:{
    // paddingTop:hp(2),
    color: "#fff",
    textAlign: "center",
    fontWeight:"bold",
    textTransform:"uppercase",
    fontSize:wp(3.5)
  },
  dosagecardtext:{
    paddingTop:hp(0.5),
    color: "#fff",
    textAlign: "center",
    fontWeight:"bold",
    textTransform:"uppercase",
    fontSize:wp(3.5)
  },
  calculatorcardtext:{
    paddingTop:hp(0.2),
    color: "#fff",
    textAlign: "center",
    fontWeight:"bold",
    textTransform:"uppercase",
    fontSize:wp(3.1)
  },
  menu:{
    fontSize: 22, 
    color: '#323789', 
    fontWeight: 'bold', 
    textAlign: 'center', 
    // marginBottom: 15 
    // marginLeft:wp(20)
  },
  henbackgroundImage: {
    width:wp(90),
    height: hp(20),
    justifyContent: 'center',
    alignItems:"center",
    // padding:wp(4),
    resizeMode:"contain",
    position:"absolute",
    opacity: 0.1,
  },
  // overlay: {
  //   ...StyleSheet.absoluteFillObject, // Covers entire ImageBackground
  //   backgroundColor: 'rgba(0, 0,0, 0.2)', 
  // },
});

export default Home;
