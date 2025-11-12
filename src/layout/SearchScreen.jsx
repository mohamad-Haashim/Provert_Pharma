import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, FlatList, StyleSheet,BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ENDPOINTS } from '../environment-url/url'; // Adjust path as needed
import AsyncStorage from '@react-native-async-storage/async-storage';
import { wp, hp } from '../common/responsive';
import Icon from 'react-native-vector-icons/Ionicons'; 

const SearchScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // Initialized as empty array
  const [subcategories, setSubcategories] = useState([]); // Initialized as empty array
  const [filteredResults, setFilteredResults] = useState([]);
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
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(ENDPOINTS.productList, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      const data = await response.json();
      if (data && data.code === "200") {
        setProducts(data.responseData.productList);
      }
    };

    const fetchCategories = async () => {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(ENDPOINTS.categoryList, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      const categorydata = await response.json();
      if (categorydata && categorydata.code === "200") {
        setCategories(categorydata.responseData.categoryList);
      }
    };

    const fetchSubcategories = async () => {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(ENDPOINTS.subcategoryList, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      const subcategorydata = await response.json();
      
      if (subcategorydata && subcategorydata.code === "200") {
        setSubcategories(subcategorydata.responseData.subCategoryList);
      }
    };
     
    fetchProducts();
    fetchCategories();
    fetchSubcategories();
  }, []);

  const handleSearch = (text) => {
    setSearchTerm(text);
    
    const filteredProducts = products.filter(product =>
      product.product_name.toLowerCase().includes(text.toLowerCase())
    );

    const filteredCategories = categories.filter(category =>
      category.category_name.toLowerCase().includes(text.toLowerCase())
    );

    const filteredSubcategories = subcategories.filter(subcategory =>
      subcategory.sub_category_name.toLowerCase().includes(text.toLowerCase())
    );

    let results = [];
    
    // Add Products Header if there are any products
    if (filteredProducts.length) {
        results.push({ key: 'header-products', type: 'header', title: 'Products' });
        filteredProducts.forEach((item, index) => {
            results.push({ ...item, type: 'product', key: `product-${item.id}-${index}` });
        });
    }

    // Add Categories Header if there are any categories
    if (filteredCategories.length) {
        results.push({ key: 'header-categories', type: 'header', title: 'Categories' });
        filteredCategories.forEach((item, index) => {
            results.push({ ...item, type: 'category', key: `category-${item.id}-${index}` });
        });
    }

    // Add Subcategories Header if there are any subcategories
    if (filteredSubcategories.length) {
        results.push({ key: 'header-subcategories', type: 'header', title: 'Subcategories' });
        filteredSubcategories.forEach((item, index) => {
            results.push({ ...item, type: 'subcategory', key: `subcategory-${item.id}-${index}` });
        });
    }

    setFilteredResults(results);
};


  const renderItem = ({ item }) => {
    if (item.type === 'header') {
      return (
          <Text style={styles.header}>{item.title}</Text>
      );
  }

    const navigateToProductScreen = () => {
      if (item.type === 'product') {
        navigation.navigate('ProductScreen', { SearchProductId: item.id });
      } else if (item.type === 'category') {
        navigation.navigate('ProductScreen', { SearchCategoryId: item.id });
      } else if (item.type === 'subcategory') {
        navigation.navigate('ProductScreen', { SearchSubCategoryId: item.id });
      }
    };
  
    return (
      <TouchableOpacity style={styles.productItem} onPress={navigateToProductScreen}>
        <Text style={styles.productName}>{item.product_name || item.category_name || item.sub_category_name}</Text>
        <View style={styles.separator} />
      </TouchableOpacity>
    );
  };
  

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={30} color="#ff4081" />
        </TouchableOpacity>
        <TextInput
          style={styles.searchBar}
          placeholder="Search..."
          placeholderTextColor="#aaa"
          value={searchTerm}
          onChangeText={handleSearch}
            color= '#666'
        />
      </View>
      <FlatList
  data={filteredResults}
  renderItem={renderItem}
  keyExtractor={item => item.key} // Unique key based on type and id
  style={styles.dropdown}
/>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(3),
    // backgroundColor: '#f9f9f9',
    backgroundColor: '#fcf5ff',
  },
  backIcon: {
    marginRight: wp(2),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2),
    marginTop: hp(2),
  },
  searchBar: {
    flex: 1,
    height: hp(6),
    borderWidth: 1,
    borderColor: '#ff4081',
    borderRadius: 25,
    paddingHorizontal: wp(4),
    backgroundColor: '#fff',
    marginLeft: wp(0.5),
  },
  dropdown: {
    marginTop: 8,
    color: '#666',

  },
  productItem: {
    padding: 12,
  },
  productName: {
    fontSize: 16,
    color: '#666',
  },
  separator: {
    height: 1,
    backgroundColor: '#ff4081',
    marginTop: 4,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff4081',
    padding: 10,
    backgroundColor: '#f9f9f9',
},

});

export default SearchScreen;
