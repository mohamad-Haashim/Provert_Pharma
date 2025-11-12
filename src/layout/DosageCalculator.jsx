import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, FlatList, StyleSheet, BackHandler, Image,ActivityIndicator,Modal,ImageBackground } from 'react-native';
import { KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ENDPOINTS } from '../environment-url/url'; // Adjust path as needed
import AsyncStorage from '@react-native-async-storage/async-storage';
import { wp, hp } from '../common/responsive';
import Icon from 'react-native-vector-icons/Ionicons';
// import DropDownPicker from 'react-native-dropdown-picker';
import { TextInput } from 'react-native-paper';
// import seveanimal from '../assests/images/saveanimal.jpg'
// import { SelectList } from 'react-native-dropdown-select-list'
import RenderHTML from "react-native-render-html";
import { useWindowDimensions } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
// import ActivityIndicator from "react-native-vector-icons/ActivityIndicator";
import  FontAwesome5  from "react-native-vector-icons/Ionicons";
import header from '../assests/images/header.png'; 


const DosageCalculator = () => {
  const { width } = useWindowDimensions();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const navigation = useNavigation();
  // const [Speciesopen, setSpeciesOpen] = useState(false);
  const [Speciesvalue, setSpeciesValue] = useState(null);
  const [Speciesitems, setSpeciesItems] = useState([]);

  // const [Antimicrobialopen, setAntimicrobialOpen] = useState(false);
  const [Antimicrobialvalue, setAntimicrobialValue] = useState(null);
  const [Antimicrobialitems, setAntimicrobialItems] = useState([]);

  // const [Administrationopen, setAdministrationOpen] = useState(false);
  const [Administrationlvalue, setAdministrationValue] = useState(null);
  const [Administrationitems, setAdministrationItems] = useState([]);

  
  const [flock, setflock] = useState('')
  const [bodyweight, setBodyweight ]= useState('')

  const [AverageBody, setAverageBody] = useState('')
  const [DosageCal, setDosageCal] = useState('')
  const [brandlist, setbrandlist] = useState('')
  const [Antimicroabialrequired, setAntimicroabialrequired] = useState('')
  const [AntimicroabialConcentration, setAntimicroabialConcentration] = useState('')
  const [AntimicroabialProduct, setAntimicroabialProduct] = useState('')
  const [VolumnPer, setVolumnPer] = useState('')
  const [InjectionVolumn, setInjectionVolumn] = useState('')
  const [DistilledWater, setDistilledWater] = useState('')

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const[notes,setNotes]=useState("")
  

 const state_URL ="https://hermonsolutions.com/clients/provet/uat-api/"
 
 const handleSubmit = () => {
  
  setIsSubmitted(true); 
};

 useEffect(() => {
  const onBackPress = () => {
    setSpeciesValue("")
    setAntimicrobialValue("")
    setAdministrationValue("")
    setAverageBody("");
    setDosageCal("");
    setbrandlist("");
    setAntimicroabialrequired("");
    setAntimicroabialConcentration("");
    setAntimicroabialProduct("");
    setVolumnPer("");
    setInjectionVolumn("");
    setDistilledWater("");
    navigation.goBack(); 
    return true;
  };  
  const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
  return () => backHandler.remove();
}, [navigation]);

  const speciesList = async () => {
    try {
      setLoading(true);
      const response = await fetch(ENDPOINTS.speciesList, {
        method: "GET",
      });

      const data = await response.json();
      if (data.responseData?.speciesList) {
        const formattedSpecies = data.responseData.speciesList.map((item) => ({
          label: item.species_name,
          value: item.id,
        }));

        setSpeciesItems(formattedSpecies);

      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }finally {
      setLoading(false); 
    }
  };

  const AntimicrobialList = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(ENDPOINTS.productNameList, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          species_id: Speciesvalue,
        }),
      });

      const data = await response.json();
      console.log("API Respgbgbggonse:", data);

      if (data.responseData?.vetproductNameList) {
        const formattedAntimicrobialList = data.responseData.vetproductNameList.map((item) => ({
          label: item.product_name,
          value: item.id,
        }));

        console.log("Formatted Antimicrobial List:", formattedAntimicrobialList);
        setAntimicrobialItems(formattedAntimicrobialList);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }finally {
      setLoading(false); 
    }
  };


  useEffect(() => {
    console.log("Speciesitems Updated:", Speciesitems);
  }, [Speciesitems]);
  useEffect(() => {
    console.log("Speciesvalue Updated:", Speciesvalue);
  }, [Speciesvalue]);
  useEffect(() => {
    console.log("Antimicrobialvalue Updated:", Antimicrobialvalue);
  }, [Antimicrobialvalue]);

  const Administrationlist = async () => {
    try {
      const response = await fetch(ENDPOINTS.routeOfAdmList, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: Antimicrobialvalue,
        }),
      });

      const data = await response.json();
      console.log("API Response:", data);

      if (data.responseData?.routeOfAministraionList) {
        const formattedTypeList = data.responseData.routeOfAministraionList.map((item) => ({
          label: item.type,
          value: item.id,
        }));

        console.log("Formatted Type List:", formattedTypeList);
        setAdministrationItems(formattedTypeList);
      } else {
        console.error("No routeOfAministraionList found in API response");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const DosageCalMax = async () => {
    try {
      console.log("this is caalling");
      
      const response = await fetch(ENDPOINTS.maximumDosageList, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          species_id: Speciesvalue,
          product_id: Antimicrobialvalue,
          route_of_adm_id: Administrationlvalue,

        }),
      });
      const data = await response.json();
      if (data.responseData?.maximumDosageList?.length > 0) {
        const dosageValue = data.responseData.maximumDosageList[0].filter_dosage;
        const notesValue = data.responseData.maximumDosageList[0].org_dosage;
        setDosageCal(dosageValue);
        if(notesValue.length > 0){
          setNotes(notesValue);
        }else{
          setNotes("");
        }
        
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const Brandlist = async () => {
    try {
      const response = await fetch(ENDPOINTS.brandList, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          species_id: Speciesvalue,
          product_id: Antimicrobialvalue,
          route_of_adm_id: Administrationlvalue,
        }),
      });
      const data = await response.json();
      if (data.responseData?.brandList?.length > 0) {
        const fullBrandList = data.responseData.brandList.map(brand => ({
          brand_name: brand.brand_name,
          withdrawal_period: brand.withdrawal_period,
          imageUrl: `${state_URL}${brand.path}${brand.altered_file_name}`,
        }));
        setbrandlist(fullBrandList); // save full array
      } else {
        setbrandlist([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setbrandlist([]);
    }
  };
  

  useEffect(() => {
    speciesList();
    Administrationlist();
    Brandlist();
  }, [])

  useEffect(() => {
    AntimicrobialList();
  }, [Speciesvalue])

  useEffect(() => {
    Administrationlist();
  }, [Antimicrobialvalue])


  useEffect(() => {
    DosageCalMax();
    console.log("used 1")
    setDosageCal('');
    setbrandlist('');
    setNotes('')
  }, [Speciesvalue, Antimicrobialvalue, Administrationlvalue])

  useEffect(() => {
    DosageCalMax();
    console.log("used 2")
  },[notes])

  useEffect(() => {
    Brandlist();
  }, [Speciesvalue, Antimicrobialvalue, Administrationlvalue])


  // useEffect(() => {
  //   const onBackPress = () => {
  //     navigation.goBack();
  //     return true;
  //   };

  //   const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

  //   return () => backHandler.remove();
  // }, [navigation]);

  useEffect(() => {
    const fetchProducts = async () => {
      // try{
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
    // } catch (error) {
    //       console.error('Error downloading product:', error);
    //       Alert.alert("Error", "Could not initiate download.");
    //     }
    }

    fetchProducts();

  }, []);

  const handleSearch = (text) => {
    setSearchTerm(text);

    const filteredProducts = products.filter(product =>
      product.product_name.toLowerCase().includes(text.toLowerCase())
    );

    let results = [];

    // Add Products Header if there are any products
    if (filteredProducts.length) {
      results.push({ key: 'header-products', type: 'header', title: 'Products' });
      filteredProducts.forEach((item, index) => {
        results.push({ ...item, type: 'product', key: `product-${item.id}-${index}` });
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
        navigation.navigate('ProductScreen', { DosageProductId: item.id });
      }
    };

    return (
      <TouchableOpacity style={styles.productItem} onPress={navigateToProductScreen}>
        <Text style={styles.productName}>{item.product_name}</Text>
        <View style={styles.separator} />
      </TouchableOpacity>
    );
  };

  const calculateAntimicrobial = () => {
    const parsedFlock = parseFloat(String(flock || "").trim()) || 0;
    const parsedAverageBody = parseFloat(String(AverageBody || "").trim()) || 0;
    const parsedDosageCal = parseFloat(String(DosageCal || "").trim()) || 0;

    if (parsedFlock > 0 && parsedAverageBody > 0 && parsedDosageCal > 0) {
      const result = (parsedFlock * parsedAverageBody * parsedDosageCal) / 1000;
      setAntimicroabialrequired(result.toString());
    } else {
      setAntimicroabialrequired(""); 
    }
  };

  const DogAntimicrobial = () => {
    if (bodyweight && DosageCal) {
      const result = parseFloat(bodyweight) * parseFloat(DosageCal);
      setAntimicroabialrequired(result.toFixed(2)); 
    } else {
      setAntimicroabialrequired('');
    }
  };
  useEffect(() => {
    calculateAntimicrobial();
  }, [flock, AverageBody, DosageCal]);


  useEffect(() => {
    DogAntimicrobial();
  }, [bodyweight, DosageCal]);
  
  

  const calculateAntimicrobialProduct = (required, concentration) => {
    if (required && concentration) {
      const product = parseFloat(required) / parseFloat(concentration);
      setAntimicroabialProduct(product.toString());
    } else {
      setAntimicroabialProduct("");
    }
  };

  useEffect(() => {
    calculateAntimicrobialProduct(
      Antimicroabialrequired,
      AntimicroabialConcentration.replace("mg/ml", "")
    );
  }, [Antimicroabialrequired, AntimicroabialConcentration]);

  const calculateInjectionVolume = () => {
    if (flock && VolumnPer) {
      const volume = parseFloat(flock) * parseFloat(VolumnPer);
      setInjectionVolumn(volume.toString());
    } else {
      setInjectionVolumn("");
    }
  };
  const calculateDistilledWater = () => {
    if (InjectionVolumn && AntimicroabialProduct) {
      const waterAmount = parseFloat(InjectionVolumn) - parseFloat(AntimicroabialProduct);
      setDistilledWater(waterAmount.toString());
    } else {
      setDistilledWater("");
    }
  };

  useEffect(() => {
    calculateDistilledWater();
    calculateInjectionVolume();
  }, [VolumnPer, InjectionVolumn, AntimicroabialProduct]);

  useEffect(() => {
    if (Speciesvalue === '1') {
      calculateAntimicrobial(); 
    } else if (Speciesvalue === '2' || Speciesvalue === '3' || Speciesvalue === '4' || Speciesvalue === '5' || Speciesvalue === '6') {
      // calculateAntimicrobialValues();
      DogAntimicrobial(); 
    }
  }, [Speciesvalue, flock, AverageBody, DosageCal, bodyweight,AntimicroabialConcentration]); 

  const Dropdown = ({ data, selectedValue, setSelectedValue,placeholder }) => {
    const [modalVisible, setModalVisible] = useState(false);
  
    return (
      <View style={styles.dropDownContainer}>
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setModalVisible(true)}
        >
          <Text
            style={[
              styles.selectedText,
              !selectedValue && { color: "#9c9cbd" }, // Placeholder color
            ]}
          >
          {selectedValue ? selectedValue.label : placeholder}
          </Text>
          <FontAwesome5 name="chevron-down" size={20} color="#ff4081" />
        </TouchableOpacity>
  
        {/* Modal for Dropdown */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <FlatList
                data={data}
                keyExtractor={(item) => item.value.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.item}
                    onPress={() => {
                      setSelectedValue(item);
                      setModalVisible(false);
                    }}
                  >
                    <Text style={styles.itemText}>{item.label}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  };

  const CustomDropdown = ({ data, selectedValue, setSelectedValue, placeholder }) => {  
    const [modalVisible, setModalVisible] = useState(false);
  
    // Create fallback data when no data is available
    const dropdownData = data.length === 0
      ? [{ label: "Select Species", value: null }]
      : data;
  
    return (
      <View style={styles.dropDownContainer}>
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setModalVisible(true)}
        >
          <Text  style={[
              styles.selectedText,
              !selectedValue && { color: "#9c9cbd" }, 
            ]}>
            {selectedValue?.label || placeholder}
          </Text>
          <FontAwesome5 name="chevron-down" size={20} color="#ff4081" />
        </TouchableOpacity>
  
        {/* Modal for Dropdown */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <FlatList
                data={dropdownData}
                keyExtractor={(item) => (item.value ? item.value.toString() : "null")}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.item}
                    onPress={() => {
                      if (item.value !== null) {
                        setSelectedValue(item);
                        setModalVisible(false);
                      }
                    }}
                    disabled={item.value === null} 
                  >
                    <Text
                      style={[
                        styles.itemText,
                        item.value === null ? { color: "#999" } : {},
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  };
  
  
  return (
    <ScrollView style={styles.container}> 
    <View >
       {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#d119a3"/>
          </View>
        )}
      {/* <FlatList
        ListHeaderComponent={ */}
          <View >
          <ImageBackground source={header} style={styles.backgroundImage}>
            <View style={styles.searchContainer}>
             
              <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
                <Icon name="arrow-back" size={25} color="#323789" />
              </TouchableOpacity>
              
                <Text style={styles.title}>Dosage calculator</Text>
                
            </View>
            </ImageBackground>
            
            {/* <TextInput
                  style={styles.labelsearchBar}
                  placeholder="Search..."
                  placeholderTextColor="#ff4081"
                  value={searchTerm}
                  onChangeText={handleSearch}
                  // color= '#666'
                /> */}
            <View style={styles.inputcontainer}>
            <View style={{ overflow: 'hidden' }}>
              <View style={{ position: "relative", zIndex: 3000 }}>
              <View style={{ marginTop: hp(2) }}>
        <View style={styles.container1}>
        <Dropdown
           onValueChange={(item) => {
            setSpeciesValue(item?.value);
            setAntimicrobialValue(null); 
          }}
          
          placeholder="Species"
          data={Speciesitems}
          selectedValue={Speciesitems.find((item) => item.value === Speciesvalue) || null}
          setSelectedValue={(item) => {
            setSpeciesValue(item?.value);
          }}
         />
          </View>
          </View>

          <View style={{ marginTop: hp(2) }}>
          <CustomDropdown
            onChange={(item) => {
              setAntimicrobialValue(item?.value);
            }}
            data={Antimicrobialitems}
            selectedValue={Antimicrobialitems.find((item) => item.value === Antimicrobialvalue) || null}
            setSelectedValue={(item) => {
              setAntimicrobialValue(item?.value);
            }}
            placeholder="Name of Antimicrobial"
          />
        </View>
        
        <View style={{ marginTop: hp(2) }}>
        <CustomDropdown
            // items={Administrationitems}
            // onValueChange={(value) => setAdministrationValue(value)}
            onChange={(item) => {
              setAdministrationValue(item?.value);
            }}
            data={Administrationitems}
            // selectedValue={Administrationlvalue}
            // setSelectedValue={setAdministrationValue}
            selectedValue={Administrationitems.find((item) => item.value === Administrationlvalue) || null}
            setSelectedValue={(item) => {
              setAdministrationValue(item?.value);
            }}
            placeholder="Route of Administration"
        />
        </View>
                
           {/* <View style={styles.dropDownContainer}>
              <View style={{ borderWidth: 1, borderColor: "#ff4081" }}> 
                <RNPickerSelect
                  onValueChange={(value) => setAntimicrobialValue(value)}
                  items={Antimicrobialitems}
                  value={Antimicrobialvalue} 
                  placeholder={{ label: "Name of Antimicrobial", value: null }}
                  useNativeAndroidPickerStyle={false}
                  style={{
                    inputIOS: {
                      fontSize: wp(4),
                      color: "#000",
                      backgroundColor: "#fff",
                      paddingVertical: hp(1),
                      paddingHorizontal: wp(2),
                    },
                    inputAndroid: {
                      fontSize: wp(4),
                      color: "#000",
                      backgroundColor: "#fff",
                      paddingVertical: hp(1),
                      paddingHorizontal: wp(2),
                    },
                    placeholder: { color: "#9c9cbd" },
                  }}
                  Icon={() => {
                    return <FontAwesome5 name="chevron-down" size={20} color="#ff4081" style={styles.chevrondown}/>;
                  }}
                />
              </View>
            </View>*/}
               
           {/* <View style={styles.dropDownContainer}>
              <View style={{ borderWidth: 1, borderColor: "#ff4081" }}> 
                <RNPickerSelect
                  onValueChange={(value) => setAdministrationValue(value)}
                  items={Administrationitems}
                  placeholder={{ label: "Administration", value: null }}
                  useNativeAndroidPickerStyle={false}
                  style={{
                    inputIOS: {
                      fontSize: wp(4),
                      color: "#000",
                      backgroundColor: "#fff",
                      paddingVertical: hp(1),
                      paddingHorizontal: wp(2),
                    },
                    inputAndroid: {
                      fontSize: wp(4),
                      color: "#000",
                      backgroundColor: "#fff",
                      paddingVertical: hp(1),
                      paddingHorizontal: wp(2),
                    },
                    placeholder: { color: "#9c9cbd" },
                  }}
                  Icon={() => {
                    return <FontAwesome5 name="chevron-down" size={20} color="#ff4081" style={styles.chevrondown}/>;
                  }}
                />
              </View>
            </View>*/}
                {Speciesvalue === '1' && (
                <TextInput
                  mode="outlined"
                  // style={[styles.inputField, flock && styles.errorInput]}
                  style={[styles.labelField, flock && styles.errorInput]}
                  label="Flock Size (nos)"
                  value={flock}
                  onFocus={() => setflock('' || flock)}
                  onChangeText={(text) => {
                    setflock(text);
                    calculateAntimicrobial();
                    calculateInjectionVolume();
                    calculateDistilledWater();
                  }}
                  keyboardType="numeric"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', // Border color when focused
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                    // roundness: 25,
                  }}
                />
                )}
                {['2', '3', '4', '5', '6'].includes(Speciesvalue) && (
                <TextInput
                  mode="outlined"
                  // style={[styles.inputField, flock && styles.errorInput]}
                  style={[styles.labelField, bodyweight && styles.errorInput]}
                  label="Body Weight (kg)"
                  value={bodyweight}
                  onFocus={() => setBodyweight('' || bodyweight)}
                  // onFocus={() => setBodyweight(bodyweight.replace(' kg', ''))}
                  // onBlur={() => {
                  //   if (bodyweight && !bodyweight.endsWith(' kg')) {
                  //     setBodyweight(`${bodyweight} kg`);
                  //   }
                  // }}
                  onChangeText={(text) => {
                    setBodyweight(text);
                    DogAntimicrobial();
                    
                  }}
                  keyboardType="numeric"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', // Border color when focused
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                    // roundness: 25,
                  }}
                />
                )}
                {Speciesvalue === '1' && (
                <TextInput
                  mode="outlined"
                  style={[styles.labelField, AverageBody && styles.errorInput]}
                  label="Average Body Weight (g)"
                  value={AverageBody}
                  // onFocus={() => setAverageBody(AverageBody.replace('g', ''))}
                  onFocus={() => setAverageBody('' || AverageBody)}
                  // onBlur={() => {
                  //   if (AverageBody && !AverageBody.endsWith('g')) {
                  //     setAverageBody(`${AverageBody}g`);
                  //   }
                  // }}
                  onChangeText={(text) => {
                    if (text === '') {
                      setAverageBody('');
                    } else {
                      const numericText = text.replace(/[^0-9.]/g, '');

                      if ((numericText.match(/\./g) || []).length > 1) {
                        return;
                      }

                      setAverageBody(numericText);
                    }
                    calculateAntimicrobial();
                  }}
                  keyboardType="decimal-pad"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', // Border color when focused
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                  }}
                />
                )}
                <TextInput
                  mode="outlined"
                  style={[styles.labelField, DosageCal && styles.errorInput]}
                  label="Dosage (mg/kg body weight)"
                  value={DosageCal.toString()}
                  // onFocus={() => setDosageCal(DosageCal.replace('mg/kg', ''))}
                  onFocus={() => setDosageCal('' || DosageCal)}
                  // onBlur={() => {
                  //   if (DosageCal && !DosageCal.endsWith('mg/kg')) {
                  //     setDosageCal(`${DosageCal}mg/kg`);
                  //   }
                  // }}
                  onclick={(console.log(DosageCal, "DosageCal"))}
                  onChangeText={(text) => {
                    if (text === '') {
                      setDosageCal('');
                    } else {
                      const numericText = text.replace(/[^0-9.]/g, '');

                      if ((numericText.match(/\./g) || []).length > 1) {
                        return;
                      }

                      setDosageCal(numericText);
                    }
                    calculateAntimicrobial();
                  }}
                  keyboardType="numeric"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', // Border color when focused
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                  }}
                />
                {notes?.length > 0 ? (
              <Text style={styles.notes}>{notes}</Text>
            ) : null}

                <TextInput
                  mode="outlined"
                  style={[styles.labelField, AntimicroabialConcentration && styles.errorInput]}
                  label="Antimicrobial Concentration (mg/ml)"
                  value={AntimicroabialConcentration}
                  // onFocus={() => setAntimicroabialConcentration(AntimicroabialConcentration.replace('mg/ml', ''))}
                  onFocus={() => setAntimicroabialConcentration('' || AntimicroabialConcentration)}
                  // onBlur={() => {
                  //   if (AntimicroabialConcentration && !AntimicroabialConcentration.endsWith('mg/ml')) {
                  //     setAntimicroabialConcentration(`${AntimicroabialConcentration}mg/ml`);
                  //   }
                  // }}
                  onChangeText={(text) => {
                    if (text === '') {
                      setAntimicroabialConcentration('');
                    } else {
                      const numericText = text.replace(/[^0-9.]/g, '');

                      if ((numericText.match(/\./g) || []).length > 1) {
                        return;
                      }

                      setAntimicroabialConcentration(numericText);
                    }
                    calculateAntimicrobialProduct(Antimicroabialrequired, text);
                  }}
                  keyboardType="numeric"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', // Border color when focused
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                  }}
                />
                
              {Speciesvalue === '1' && Administrationlvalue === '2' && (
                <TextInput
                  mode="outlined"
                  style={[styles.labelField, VolumnPer && styles.errorInput]}
                  label="Injection Volume Per Animal or Bird (ml)"
                  // onFocus={() => setVolumnPer(VolumnPer.replace('ml', ''))}
                  // onBlur={() => {
                  //   if (VolumnPer && !VolumnPer.endsWith('ml')) {
                  //     setVolumnPer(`${VolumnPer}ml`);
                  //   }
                  // }}
                  onFocus={() => setVolumnPer('' || VolumnPer)}
                  value={VolumnPer}
                  // onChangeText={(text) => {
                  //   setVolumnPer(text);
                  //   calculateInjectionVolume();
                  // }}
                  onChangeText={(text) => {
                    if (text === '') {
                      setVolumnPer('');
                    } else {
                      const numericText = text.replace(/[^0-9.]/g, '');

                      if ((numericText.match(/\./g) || []).length > 1) {
                        return;
                      }

                      setVolumnPer(numericText);
                    }
                    calculateInjectionVolume();
                  }}

                  keyboardType="numeric"
                  theme={{
                    colors: {
                      outline: '#ff4081',
                      primary: '#323789', 
                      background: '#fff',
                      onSurfaceVariant: '#9c9cbd',
                    },
                  }}
                />
             )}
                <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
                  <Text style={styles.saveButtonText}>
                    <Ionicons name="calculator" size={15} color="#fff" /> Calculation </Text>
                </TouchableOpacity>
              </View>

              {(isSubmitted && Speciesvalue && Administrationlvalue && 
            ((Antimicrobialvalue && flock && AverageBody && DosageCal && VolumnPer && AntimicroabialConcentration) || 
            (isSubmitted && bodyweight && DosageCal && AntimicroabialConcentration) || 
            (isSubmitted && Speciesvalue && Administrationlvalue && 
              Antimicrobialvalue && flock && AverageBody && DosageCal && AntimicroabialConcentration))) 
              && (                
            <>

           
            <View
              style={[
                styles.informationcard,
                Antimicroabialrequired && styles.errorInput,
                {
                  minHeight: 50, // Ensures a base height if no content
                  justifyContent: "center",
                  alignItems: "center",
                },
              ]}
            >
              <Text style={[styles.subText, { textAlign: "center" }]}>
                Amount of Antimicrobial required:{" "}
              </Text>
              <Text
                style={[
                  styles.calculationtext,
                  {
                    flexWrap: "wrap",
                    flexShrink: 1,
                    minHeight: 20,
                    textAlign: "center",
                  },
                ]}
              >
                {Antimicroabialrequired ? `${Antimicroabialrequired} (mg)` : ""}
              </Text>
            </View>

              <View
                style={[
                  styles.informationcard,
                  AntimicroabialProduct && styles.errorInput,
                  { minHeight: 50 }, // Ensures a base height if no content
                ]}
              >
                <Text style={styles.subText}>Amount of Antimicrobial Product required:</Text>
                <Text
                  style={[
                    styles.calculationtext,
                    { flexWrap: "wrap", flexShrink: 1, minHeight: 20 },
                  ]}
                >
                  {AntimicroabialProduct ? `${AntimicroabialProduct}(ml or g)` : ""}
                </Text>
              </View>

              {Speciesvalue === '1' && Administrationlvalue === '2' && (
                <>
                  <Text
                    style={[styles.informationcard, InjectionVolumn && styles.errorInput]}
                  >
                    <Text style={styles.subText}>Volume of Injectable and Diluent: </Text>
                     <Text style={styles.calculationtext}> {InjectionVolumn ? `${InjectionVolumn}(ml)` : ''}</Text>
                  </Text>

                  <Text
                    style={[styles.informationcard, DistilledWater && styles.errorInput]}
                  >
                    <Text style={styles.subText}>Amount Of Sterile Distilled Water: </Text>
                   <Text style={styles.calculationtext}>{DistilledWater ? `${DistilledWater}(ml)`:''}</Text> 
                  </Text>
                </>
              )}
          {brandlist.length > 0 ? (
  <>
    <View style={{ marginTop: hp(1), marginBottom: hp(1) }}>
      <Text style={styles.title}>Provet Option</Text>
    </View>

    {brandlist.map((brand, index) => (
      <View key={index} style={styles.card}>
        {brand.imageUrl && (
          <Image source={{ uri: brand.imageUrl }} style={styles.image} />
        )}
        <Text style={styles.text}>{brand.brand_name}</Text>

        {brand.withdrawal_period && (
          <>
            <Text style={styles.withdratitle}>Withdrawal Period</Text>
            <View style={styles.subText}>
              <RenderHTML
                source={{ html: brand.withdrawal_period }}
                contentWidth={width}
                tagsStyles={{ p: styles.calculationtext }}
              />
            </View>
          </>
        )}
      </View>
    ))}
  </>
) : null}

          </>
        )}
              </View>
              {/* </ScrollView> */}
              {/* </KeyboardAvoidingView> */}
            </View>
          </View>
        {/* }
        data={filteredResults}
         keyboardShouldPersistTaps="handled"
         nestedScrollEnabled={true}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        style={styles.dropdown}
      /> */}

    </View>
    </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(0),
    backgroundColor: '#fcf5ff',
  },
  inputcontainer: {
    // flex: 1,
    padding: wp(3),
    // backgroundColor: '#F5F5F5',
  },
  backIcon: {
    marginRight: wp(5),
  },
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2),
    marginTop: hp(2),
    padding:wp(2)
  },
  labelsearchBar: {
    flex: 1,
    height: hp(6),
    borderWidth: 1,
    borderColor: '#ff4081',
    // borderRadius: 25,
    paddingHorizontal: wp(4),
    backgroundColor: '#fff',
    marginLeft: wp(0.5),
  },

  title: {
    fontSize: wp(5), // 10% of screen width
    fontWeight: 'bold',
    // marginBottom: hp(2), // 2% of screen height
    color: '#323789',
    fontFamily: 'Monsterrat-italic',
  },
  dropdown: {
    marginTop: 8,
    color: '#000',
    // height:hp(),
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
  inputField: {
    height: hp(6), // 6% of screen height
    width: '100%',
    marginVertical: hp(2), // 2% of screen height
    paddingHorizontal: wp(5), // 5% of screen width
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
  labelField: {
    borderRadius: 25,
    marginVertical: hp(1),
    height: hp(6),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // elevation: 5,
    // overflow: 'hidden',
    fontSize:wp(3.8),
   
  
  },
  card: {
    alignSelf: "center",
    alignItems: "center",
    width: wp(80),
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: hp(1),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 2,
    marginTop:hp(1)
  },
  informationcard: {
    alignSelf: "center",
    alignItems: "center",
    width: wp(90),
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: hp(1),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 2,
    marginTop:hp(1)
  },
  image: {
    width: wp(75),
    height: wp(40),
    borderRadius: wp(15),
    marginBottom: hp(1),
    resizeMode:"cover"
  },
  text: {
    fontSize: wp(3.5),
    textAlign: "center",
    color: "#333",
    fontFamily: "montserrat-regular",
  },
  cardtitle: {
    fontFamily: "montserrat-regular",
  },
  withdratitle:{
    fontSize: wp(4), // 10% of screen width
    fontWeight: 'bold',
    // marginBottom: hp(2), // 2% of screen height
    color: '#323789',
    fontFamily: 'Monsterrat-italic',
    textAlign: "center",
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop:hp(35)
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
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(127, 126, 126, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999, 
  },
  chevrondown:{
    position: "absolute", 
    right: 10,  
    top: 20, 
    transform: [{ translateY: -10 }],  
    justifyContent: "center", 
    alignItems: "center",
  },
  subText:{
    fontWeight:"bold",
    color:"#666666",
  },
  calculationtext:{
    fontWeight:"bold",
    color:"#333333",
  },


  container1: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding:wp(1),
  },
  dropDownContainer: {
    width: wp(93),
    borderWidth: 1,
    borderColor: "#ff4081",
    borderRadius: 8,
    backgroundColor: "#fff",
    // marginLeft:wp(-3),
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(4),
  },
  selectedText: {
    fontSize: wp(4),
    color: "#000",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: wp(80),
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: hp(1),
    maxHeight: hp(40),
  },
  item: {
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(4),
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  itemText: {
    fontSize: wp(4),
    color: "#000",
  },
  notes:{
    // fontWeight:"bold",
    alignSelf: "center",
    alignItems: "center",
    width: wp(90),
    borderRadius: 8,
    color:"#333333",
    marginTop:hp(-0.5)
  }

});

export default DosageCalculator;
