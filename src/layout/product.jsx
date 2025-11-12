import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Alert, TextInput, BackHandler, TouchableOpacity, StyleSheet, Image, ScrollView, Modal,ImageBackground} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { wp, hp } from '../common/responsive'; // Import responsive functions
import Logo from '../assests/images/logo.png'; // Corrected path
import { ENDPOINTS } from '../environment-url/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import HTMLView from 'react-native-htmlview';
import RNFS from 'react-native-fs';
import { PermissionsAndroid, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import header from '../assests/images/header.png'; 

const ProductScreen = ({ route }) => {
  const [token] = useState(null); // State to hold token
  const [filterOptions, setFilterOptions] = useState([]);
  const { subcategoryId, categoryId, categoryName, productTypeName, SearchProductId, SearchCategoryId, SearchSubCategoryId, DosageProductId } = route.params;

  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [menuModalVisible, setMenuModalVisible] = useState(false); // Separate state for menu modal
  const [filterModalVisible, setFilterModalVisible] = useState(false); // Separate state for filter modal
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [viewingSubcategory, setViewingSubcategory] = useState(false);
  const [selectedProductName, setSelectedProductName] = useState(categoryName);
  const [selectedProductDetails, setSelectedProductDetails] = useState(null);
  const [isDosageMode, setIsDosageMode] = useState(false);


  const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";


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
    const fetchProducts = async () => {
      try {
        const fetchedToken = await AsyncStorage.getItem('token');
        const token = fetchedToken;

        const category_id = SearchCategoryId || (selectedCategory?.id || categoryId);
        const sub_category_id = SearchSubCategoryId || (selectedSubcategory?.id || subcategoryId);
        const product_type = productTypeName;

        const response = await fetch(ENDPOINTS.productList, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ token, category_id, sub_category_id, product_type })

        });

        const data = await response.json();

        if (data && data.code === "200" && data.responseData) {
          const fetchedProduct = data.responseData.productList.map(item => {
            const imageUrl = item.images.length > 0
              ? `${BASE_URL}${item.images[0].path}${item.images[0].altered_file_name}`
              : ''; // Handle cases where there might be no image

            return {
              id: item.id,
              title: item.product_name,
              image: imageUrl,
              category: item.product_type.toLowerCase() // You may adjust this based on your requirements
            };
          });

          setProducts(fetchedProduct);
          setFilteredProducts(fetchedProduct); // Set filtered products as well
        } else if (data && data.message) {
          Alert.alert("Error", data.message);
        } else {
          Alert.alert("Error", "Unexpected response format.");
        }
      } catch (error) {
        console.error('Error fetching products data:', error);
      }
    };


    fetchProducts();
  }, [selectedCategory, selectedSubcategory, productTypeName, categoryId, subcategoryId, SearchCategoryId, SearchSubCategoryId]);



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
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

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
      } else {
        Alert.alert("Error", "Failed to fetch subcategories.");
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };



  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const fetchedToken = await AsyncStorage.getItem('token');
        const token = fetchedToken;

        if (!fetchedToken) {
          throw new Error('No token found');
        }

        const response = await fetch(ENDPOINTS.filterList, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ token: token }) // Ensure to send the fetched token
        });

        const data = await response.json();

        if (data && data.code === "200" && data.responseData) {
          const fetchedFilterOptions = data.responseData.productTypeList.map(filter => ({
            id: filter.id,
            value: filter.product_type.toLowerCase(),
            label: filter.product_type
          }));
          setFilterOptions(fetchedFilterOptions);
        } else {
          Alert.alert("Error", "Failed to fetch filter options.");
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
        Alert.alert("Error", error.message); // Show alert for better debugging
      }
    };

    fetchFilterOptions();
  }, []);


  const handleDownload = async () => {
    if (!selectedProductDetails) return;

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert("Error", "Storage permission is required to download files.");
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');

      const response = await fetch(ENDPOINTS.productDownload, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          product_id: selectedProductDetails.id,
        }),
      });

      if (response.ok) {
        const contentDisposition = response.headers.get('Content-Disposition');
        const fileName = contentDisposition
          ? contentDisposition.split('filename=')[1].replace(/"/g, '')
          : selectedProductDetails.title; // Fallback to title if filename not available

        const blob = await response.blob();
        const reader = new FileReader();

        reader.onloadend = async () => {
          const base64data = reader.result.split(',')[1]; // Extract base64 string
          const filePath = Platform.OS === 'android'
            ? `${RNFS.DownloadDirectoryPath}/${fileName}`
            : `${RNFS.DocumentDirectoryPath}/${fileName}`;

          // Write the base64 string to local storage
          await RNFS.writeFile(filePath, base64data, 'base64');
          await RNFS.scanFile(filePath); // Update media scanner
          Alert.alert("Success", `File downloaded successfully to ${filePath}`);
        };

        reader.readAsDataURL(blob); // Read the blob as a Data URL
      } else {
        const errorText = await response.text();
        Alert.alert("Error", errorText || "Failed to initiate download.");
      }
    } catch (error) {
      console.error('Error downloading product:', error);
      Alert.alert("Error", "Could not initiate download.");
    }
  };

  useEffect(() => {
    if (DosageProductId) {
      fetchProductDetails(DosageProductId);
      setIsDosageMode(true); // Set to dosage mode
      setSelectedProductDetails(null); // Clear details on new dosage
    } else {
      setIsDosageMode(false); // Reset to normal mode when no dosage is present
    }
  }, [DosageProductId]);



  // Helper function to convert blob to base64
  useEffect(() => {
    if (SearchProductId) {
      fetchProductDetails(SearchProductId);
    }
  }, [SearchProductId]);




  const fetchProductDetails = async (productId) => {
    try {
      const fetchedToken = await AsyncStorage.getItem('token');
      const token = fetchedToken;


      const response = await fetch(`${ENDPOINTS.productDetails}${productId}`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',

        },
        body: JSON.stringify({ token: token })
      });

      const data = await response.json();
      if (data && data.code === "200" && data.responseData) {
        const productDetails = {
          id: data.responseData.id,
          title: data.responseData.product_name,
          type: data.responseData.product_type, // Ensure 'product_type' exists
          composition: data.responseData.composition,
          indications: data.responseData.indications,
          withdrawal_period: data.responseData.withdrawal_period,
          dosage_and_administration: data.responseData.dosage_and_administration,
          product_tagline: data.responseData.product_tagline,

          recommendedUsage: data.responseData.recommended_usage, // Ensure 'recommended_usage' exists
          images: data.responseData.images.map(img => ({
            id: img.image_id,
            imageUrl: `${BASE_URL}${img.path}${img.altered_file_name}`,
            imageDescription: img.image_description || '',
          })),
        };

        setSelectedProductDetails(productDetails);
        setSelectedProductName(productDetails.title);

      } else {
        Alert.alert("Error", data.message || "Failed to fetch product details.");
      }


    } catch (error) {
      console.error('Error fetching product details:', error);
      Alert.alert("Error", "Could not fetch product details.");
    }
  };

  useEffect(() => {
    if (SearchCategoryId) {
      const matchedCategory = categories.find(category => category.id === SearchCategoryId);
      if (matchedCategory) {
        setSelectedCategory(matchedCategory);
        fetchSubCategories(matchedCategory.id);
      }
    }
    if (SearchSubCategoryId) {
      const matchedSubcategory = subcategories.find(subcategory => subcategory.id === SearchSubCategoryId);
      if (matchedSubcategory) {
        setSelectedSubcategory(matchedSubcategory);
      }
    }
  }, [SearchCategoryId, SearchSubCategoryId]);


  useEffect(() => {
    if (selectedFilter === 'all') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product => product.category === selectedFilter);

      if (filtered.length === 0) {
        Alert.alert(
          "No Data Found",
          "No products available for this filter.",
          [{
            text: "OK", onPress: () => {
              // Reset filter and show all products
              setSelectedFilter('all');
              setFilteredProducts(products); // Show all products
              setSelectedProductDetails(null); // Clear product details if any
            }
          }]
        );
      } else {
        setFilteredProducts(filtered);
      }
    }
  }, [selectedFilter, products]);



  const handleSearch = (text) => {
    setSearchTerm(text);
    const filtered = products.filter(product =>
      product.title.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredProducts(filtered);
  };


  const toggleMenu = () => {
    if (selectedCategory) {
      setSelectedCategory(null); // Reset on close
    }
    setSelectedCategory(null);
    setViewingSubcategory(false);
    setSubcategories([]); // Clear the subcategories if needed
    setMenuModalVisible(!menuModalVisible);
  };

  const renderProduct = (product) => (
    <TouchableOpacity
      key={product.id}
      style={styles.productItem}
      activeOpacity={0.8}
      onPress={() => fetchProductDetails(product.id)} // Pass the product ID
    >
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.productImage} />
      ) : (
        <View style={styles.placeholderImage} />
      )}
      <Text style={styles.productTitle}>{product.title}</Text>
    </TouchableOpacity>
  );


  const renderProductDetails = () => {
    if (!selectedProductDetails) return null;

    const {
      type,
      composition,
      indications,
      recommendedUsage,
      images,
      product_tagline,
      dosage_and_administration,
      withdrawal_period
    } = selectedProductDetails;

 
    return (
      <View>
  <Text  style={styles.imagetagline} >
          {product_tagline}
        </Text>
      
        <View style={styles.productDetailsContainer}>
          {images.length > 0 && (
            <Image
              source={{ uri: images[0].imageUrl }}
              style={[
                styles.productDetailsImage,
                isDosageMode ? { width: wp(55), height: hp(20) } : {}, // Adjust size for dosage mode
              ]}
            />
          )}
          <ScrollView>
          {!isDosageMode && type && (
  <DetailItem 
    label="Type" 
    value={
      <Text  style={styles.imagetagline} >
      {product_tagline}
    </Text>
    } 
  />
)}
            
            {!isDosageMode && composition && (
              <DetailItem label="Composition" value={<HTMLView value={composition}  stylesheet={HtmlStyles} />} />
            )}
            {!isDosageMode && indications && (
              <DetailItem label="Indications" value={<HTMLView value={indications} stylesheet={HtmlStyles} />} />
            )}
            {!isDosageMode && withdrawal_period && (
              <DetailItem label="Withdrawal Period" value={<HTMLView value={withdrawal_period} stylesheet={HtmlStyles} />} />
            )}
            {recommendedUsage && (
              <DetailItem label="Recommended Usage" value={<HTMLView value={recommendedUsage} stylesheet={HtmlStyles} />} />
            )}
            {dosage_and_administration && (
              <DetailItem label="Dosage and Administration" value={<HTMLView value={dosage_and_administration} stylesheet={HtmlStyles} />} />
            )}
          </ScrollView>

          {!isDosageMode && (
            <View style={styles.productHeader}>
              <TouchableOpacity
                style={styles.downloadButton}
                activeOpacity={0.8}
                onPress={handleDownload}
              >
                <Text style={styles.downloadButtonText}>Download</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };



  const DetailItem = ({ label, value }) => (
    <View style={styles.detailContainer}>
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value || 'N/A'}</Text>
    </View>
  );

  const toggleFilterMenu = () => {
    setFilterModalVisible(!filterModalVisible);
  };
  const handleCategoryPress = (category) => {
    setSelectedCategory(category);
    setViewingSubcategory(true);
    setSelectedSubcategory(null); // Reset selected subcategory when category changes
    fetchSubCategories(category.id); // Fetch subcategories for the selected category
    setSelectedProductDetails(null); // Reset product details to show product list
    setIsDosageMode(false);
  };

  const handleSubcategoryPress = (subcategory) => {
    toggleMenu(); // Close the modal
    setSelectedSubcategory(subcategory);
    setIsDosageMode(false);
    setSelectedProductDetails(null); // Reset product details to show product list
  };


  const handleBackPress = () => {
    setSelectedCategory(null);
    setViewingSubcategory(false);
  };
  return (
    <View style={styles.container}>
       <ImageBackground source={header} style={styles.backgroundImage}>
      <View style={styles.header}>
        <Image source={Logo} style={styles.logo} />
        <View style={styles.iconContainer}>
          <TouchableOpacity onPress={toggleMenu} activeOpacity={0.8}>
            <Icon name="menu" size={30} style={styles.filterIcon} color="#323789" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('SideNavBar')} activeOpacity={0.8}>
            <Icon name="person-circle" size={30} color="#323789" />
          </TouchableOpacity>
        </View>

      </View>
      </ImageBackground>
      <View style={styles.searchcontent}>
      <TextInput
        style={styles.searchBar}
        placeholder="Search..."
        placeholderTextColor={"#ff4081"}
        value={searchTerm}
        onFocus={() => {
          navigation.navigate('SearchScreen');
        }}
        onChangeText={handleSearch}
      />
      </View>
      <Text style={styles.categoryName}>{selectedProductName}</Text>


      <ScrollView contentContainerStyle={styles.productList}>
        {selectedProductDetails ? (
          renderProductDetails() // Show details if selected
        ) : (
          filteredProducts.map(renderProduct) // Show product list

        )}
        <TouchableOpacity style={styles.backToHomeButton} activeOpacity={0.8} onPress={() => navigation.goBack()}>
          <Text style={styles.backToHomeButtonText}>Back</Text>
        </TouchableOpacity>

      </ScrollView>


      <Modal
        animationType="slide"
        transparent={true}
        visible={menuModalVisible}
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
                <TouchableOpacity style={styles.backButton} activeOpacity={0.8} onPress={handleBackPress}>
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.modalFilterTitle}>Menu</Text>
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
                <TouchableOpacity style={styles.closeFilterButton} activeOpacity={0.8} onPress={toggleMenu}>
                  <Text style={styles.closeFilterButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>


      {/* Modal for Filter Menu */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={toggleFilterMenu}
      >
        <View style={styles.modalFilterContainer}>
          <View style={styles.modalFilterContent}>
            <Text style={styles.modalFilterTitle}>Select Filter</Text>
            {filterOptions.map(filter => (
              <TouchableOpacity
                key={filter.id}
                style={[styles.filterButton, selectedFilter === filter.value]}
                onPress={() => {
                  setSelectedFilter(filter.value);
                  toggleFilterMenu();
                }}
              >
                <Text style={styles.filterText}>{filter.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.closeFilterButton} activeOpacity={0.8} onPress={toggleFilterMenu}>
              <Text style={styles.closeFilterButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};


const HtmlStyles = StyleSheet.create({
  p: {
    width: wp(90), // Set width for paragraphs
    color: '#666',
  },
  ul: {
    width: wp(85), // Set width for unordered lists
    color: '#666',
  },
  h3: {
    width: wp(100), // Set width for h3 headings
    color: '#666',
  },
  h4: {
    width: wp(100), // Set width for h4 headings
    color: '#666',
  },
  strong: {
    fontSize: wp(4),
    color: '#000', // make links coloured pink
  },
});
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(0),
    // backgroundColor: '#f9f9f9',
    backgroundColor: '#fcf5ff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // marginBottom: hp(2),
    padding:wp(1)
  },
  logo: {
    width: wp(30),
    height: hp(10),
    resizeMode: 'contain',
  },
  imagetagline:{color : "#666"},
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterIcon: {
    marginRight: wp(3.5), // Add gap between filter and person icon
  },
  categoryName: {
    fontSize: wp(5.5),
    fontWeight: 'bold',
    marginBottom: hp(2),
    color: '#323789',
    padding:wp(3)
  },
  searchcontent:{
    padding:wp(2)
  },
  searchBar: {
    height: hp(6),
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: 25,
    paddingHorizontal: wp(4),
    backgroundColor: '#fff',
    marginTop:hp(1),
    marginBottom: hp(2),
    // padding:wp(3)
  },
  productList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding:wp(4.1)
  },
  productItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: wp(3),
    marginBottom: hp(2),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: hp(17),
    borderRadius: wp(1),
    marginBottom: hp(1),
  },
  productTitle: {
    fontSize: 16,
    color: '#323789',
    textAlign: 'center',
  },
  modalFilterContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalFilterContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: wp(2),
    padding: wp(4),
    alignItems: 'center',
  },
  modalFilterTitle: {
    fontSize: wp(5),
    fontWeight: 'bold',
    marginBottom: hp(2),
    color: '#666'
  },
  filterButton: {
    padding: hp(2),
    width: '100%',
    alignItems: 'center',
  },
  filterText: {
    fontSize: 18,
    color: '#323789',
  },
  closeFilterButton: {
    marginTop: hp(2),
    padding: hp(1),
    backgroundColor: '#ff4081',
    borderRadius: wp(2),
  },
  closeFilterButtonText: {
    color: '#fff',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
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
  backButtonText: {
    color: '#fff',
  },
  backButton: {
    marginTop: hp(2),
    backgroundColor: '#ff4081',
    borderRadius: wp(2), // Responsive border radius
    paddingVertical: hp(1), // Responsive padding
    paddingHorizontal: wp(4), // Responsive padding
  },
  backToHomeButton: {
    width: "30%",
    marginLeft: wp(32), // Responsive margin
    marginBottom: hp(6),
    marginTop: hp(2),
    padding: hp(1), // Responsive padding
    backgroundColor: '#ff4081',
    borderRadius: wp(5), // Responsive border radius
    justifyContent: 'center',
  },
  backToHomeButtonText: {
    justifyContent: 'center',
    color: '#fff',
    textAlign: 'center',
  },
  productDetailsDesc: {
    justifyContent: 'center',
    color: 'black',
    textAlign: 'center',
  },
  placeholderImage: {
    width: '100%',
    height: hp(17),
    backgroundColor: '#e0e0e0', // Grey placeholder for missing images
    borderRadius: wp(1),
    marginBottom: hp(1),
  },
  productDetailsContainer: {
    padding: wp(3),
    borderRadius: 5,
    marginBottom: hp(1),
    width: "100%"
  },
  htmlContent: {
    width: wp(90), // Ensures the content takes full width
    maxWidth: wp(100), // Prevents overflow
    overflow: 'hidden', // Hides any overflow
    // color:"red"
    // fontSize: 16,

  },
  productDetailsImage: {
    width: wp(80),
    height: hp(30), // Increased height for better visibility
    borderRadius: 10,
    marginBottom: hp(2),
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  productDetailsDesc: {
    justifyContent: 'center',
    color: 'black',
    textAlign: 'left',
    fontSize: wp(3.5), // Increased font size for description
    marginBottom: hp(1),
  },
  detailContainer: {
    marginBottom: hp(1), // Space between detail items
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#323789',
    fontSize: wp(5), // Increased font size for labels
    marginTop: hp(0.5), // Space between label and value
    marginBottom: hp(0.5),
  },
  detailValue: {
    marginTop: hp(0.5), // Space between label and value
    marginBottom: hp(0.5),
    color: '#666'
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: hp(2), // Space below the search bar
  },
  downloadButton: {
    backgroundColor: '#ff4081', // Example color
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10, // Space between title and button
  },
  downloadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
    
  },
});


export default ProductScreen;
