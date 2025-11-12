import React, { useState, useEffect } from 'react';
import { 
  View, Text, Image, TouchableOpacity, ScrollView, StyleSheet, 
  SafeAreaView, Alert, Dimensions,ImageBackground
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ENDPOINTS } from '../environment-url/url';
import WebView from 'react-native-webview';
import RenderHtml from 'react-native-render-html';
import { wp, hp } from '../common/responsive'; 
import Icon from 'react-native-vector-icons/Ionicons';
import header from '../assests/images/header.png'; 

const BASE_URL = "https://hermonsolutions.com/clients/provet/uat-api/";

const NewsEvents = () => {
  const [newsData, setNewsData] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);
  const navigation = useNavigation();

  const handleReadMorePress = (news) => {
    setSelectedNews(news);
  };

  const handleBackToNewsList = () => {
    setSelectedNews(null);
  };
  // const goback = () => {
  //   console.log("clined")
  //   navigation.navigate("Home");
  // };

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        const response = await fetch(ENDPOINTS.newsList, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        if (data?.responseData?.eventList) {
          const formattedNews = data.responseData.eventList.map(item => ({
            id: item.id,
            title: item.title,
            subTitle: item.sub_title,
            date: item.date,
            image: item.main_image
              ? `${BASE_URL}${item.main_image.path}${item.main_image.altered_file_name}`
              : 'https://via.placeholder.com/150',
            description: item.description,
            youtubeUrl: item.youtube_url,
            place: item.place,
            additional_images: item.additional_images?.map(img => ({
              id: img.image_id,
              image_url: `${BASE_URL}${img.path}${img.altered_file_name}`,
              image_description: img.image_description || '',
            })) || [],
          }));
          setNewsData(formattedNews);
          console.log("image", JSON.stringify(formattedNews))
        } else {
          Alert.alert("Error", data?.message || "Unexpected response format.");
        }
      } catch (error) {
        console.error('Error fetching news data:', error);
        Alert.alert("Error", "Failed to load news.");
      }
    };

    fetchNewsData();
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
      <ImageBackground source={header} style={styles.backgroundImage}>
      <TouchableOpacity activeOpacity={0.8} style={styles.backButton} onPress={() => navigation.goBack()}>
                  <Icon name="arrow-back" size={wp(8)} color="#323789" />
                  <Text style={styles.contentText}>News & Events</Text>
            </TouchableOpacity>
            </ImageBackground>
            </View>
      {!selectedNews ? (
        <ScrollView contentContainerStyle={styles.scrollViewContent} showsVerticalScrollIndicator={false}>
          
         
         
          <View style={styles.newsGrid}>
            {newsData.map((news) => (
              <View key={news.id} style={styles.newsItem}>
                 <Image source={{ uri: news.image }} style={styles.newsImage} />
                <View style={styles.newsTextContainer}>
                  <Text style={styles.newsTitle} numberOfLines={2} ellipsizeMode="tail">
                    {news.title}
                  </Text>
                  <TouchableOpacity activeOpacity={0.8} style={styles.readMoreButton} onPress={() => handleReadMorePress(news)}>
                    <Text style={styles.readMoreText}>Read More</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.newsDetailContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.contentText}>{selectedNews.title}</Text>
          <Text style={styles.subtitleText}>{selectedNews.subTitle}</Text>
          <Text style={styles.dateText}>{selectedNews.date}</Text>
          <Image source={{ uri: selectedNews.image }} style={styles.newsDetailImage} resizeMode="contain" />
          <RenderHtml contentWidth={Dimensions.get('window').width - 40} source={{ html: selectedNews.description }} 
            tagsStyles={{
              p: styles.htmltext,
              div: styles.htmltext, // Add more if needed
            }}/>

          {selectedNews.additional_images.length > 0 && (
            <View style={styles.additionalImagesContainer}>
              {selectedNews.additional_images.map((image) => (
                <View key={image.id} style={styles.imageContainer}>
                  <Image source={{ uri: image.image_url }} style={styles.additionalImage} resizeMode="contain" />
                  <RenderHtml contentWidth={Dimensions.get('window').width - 40} source={{ html: image.image_description }}
                   tagsStyles={{
                    body: styles.htmltext,  // Add this! It's important
                    p: styles.htmltext,
                    div: styles.htmltext,
                    span: styles.htmltext,
                  }}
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
              />
            </View>
          )}
          <Text style={styles.dateText}>Location: {selectedNews.place}</Text>
          <TouchableOpacity style={styles.backToHomeButton} activeOpacity={0.8} onPress={handleBackToNewsList}>
            <Text style={styles.backToHomeButtonText}>Back</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default NewsEvents;

const styles = StyleSheet.create({
  container:{
    flex: 1, 
    // backgroundColor: '#F5F5F5' 
    backgroundColor: '#fcf5ff',
  },
  scrollViewContent:{
     padding: 20 
  },
  contentText: { 
    fontSize: 22, 
    color: '#323789', 
    fontWeight: 'bold', 
    textAlign: 'center', 
    // marginBottom: 15 
    // marginLeft:wp(20)
  },
  subtitleText:{
    color:"#000000",
    fontWeight: 'bold', 
  },
  htmltext:{
    color:"#737373",
     fontWeight: 'bold', 
  },
  videoText:{
    color:"#000000",
    fontWeight: 'bold', 
  },
  dateText:{
    color:"#000000",
    fontWeight: 'bold', 
  },
  newsGrid:   {
   flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between', 
    marginTop:hp(2)
  },
  newsItem: 
  { 
    width: '48%', 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 15, 
    marginBottom: 15, 
    elevation: 3 
  },
  newsImage:{ 
    width: '100%', 
    height: 140, 
    borderRadius: 10, 
    marginBottom: 10 
  },
  newsTitle: { 
    fontSize: 16, 
    color: '#323789', 
    fontWeight: 'bold',
    marginBottom: 5 
  },
  readMoreButton: {
     backgroundColor: '#ff4081', 
     borderRadius: 12, 
     padding: 8 
    },
  readMoreText: 
  { 
    color: '#fff', 
    fontWeight: 'bold', 
    textAlign:"center",
    
  },
  newsDetailContainer: 
  { 
    padding: 20 
    },
  newsDetailImage: { 
    width: '100%', 
    height: 250, 
    borderRadius: 10, 
    marginBottom: 15 
  },
  videoPlayer: { 
    height: 200, 
    width: '100%', 
    borderRadius: 8 
  },
  backToHomeButton: { 
    backgroundColor: '#ff4081', 
    borderRadius: 12, 
    padding: 12, 
    alignItems: 'center', 
    marginTop: 20 
  },
  backToHomeButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold', 
    
  },
  backButton: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    left: wp(5), // Responsive positioning
    top: hp(3), // Responsive positioning
    // backgroundColor: 'red',
    zIndex: 99
  },
  backText: {
    marginLeft: wp(2), // Responsive margin
    fontSize: wp(4.5), // Responsive font size
    color: '#323789',
  },
  backgroundImage:{
    width:wp(100),
    height: hp(9),
    justifyContent: 'center',
    resizeMode: 'cover', 
  },
  header:{
    flexDirection:"row"
  }
});