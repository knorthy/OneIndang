import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Modal,
  useWindowDimensions, Share } from 'react-native';
import { Image, ImageBackground } from 'expo-image';
import { Ionicons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

// Importing your helpers
import { hp, wp } from '../../helpers/common';

// Importing student data constants
import { STUDENT_CATEGORIES, STUDENT_PROPERTIES, GALLERY_IMAGES, MOCK_REVIEWS } from '../../constants/studentData';
import { styles as stylesMaker } from '../../styles/studmainStyles.js';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TYPE } from '../../constants/type';
import StatusBarScrim from '../../components/StatusBarScrim';
import { useInlineDetailBack } from '../../hooks/use-inline-detail-back';
import { useRouter } from 'expo-router';

// Detail page for one listing; a module-level component so its tab and viewer state survive parent re-renders.
const PropertyDetailsScreen = ({ item, onBack }) => {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const { width: winWidth } = useWindowDimensions();
    
    // CONDITION: If Scholarship, remove gallery and review tabs
    const tabs = item.type === 'Scholarship' 
        ? ['About'] 
        : ['About', 'Gallery', 'Review'];

    const [activeTab, setActiveTab] = useState('About');
    
    // IMAGE VIEWER STATES
    const [isViewerVisible, setIsViewerVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    //  MOCK DATA FOR TABS 
    const galleryImages = [item.image, ...GALLERY_IMAGES];

    const reviews = MOCK_REVIEWS;

    // Helper to open viewer
    const openImageViewer = (index) => {
        setSelectedImageIndex(index);
        setIsViewerVisible(true);
    };

    // LOGIC TO SWITCH CONTENT 
    const renderContent = () => {
        if (activeTab === 'About') {
            return (
                <View>
                    {/* Facilities Icons (Only for Non-Scholarships) */}
                    {item.type !== 'Scholarship' && (
                    <View style={styles.facilitiesContainer}>
                        <View style={styles.facilityItem}>
                            <Ionicons name="bed-outline" size={hp(3)} color={colors.textSecondary} />
                            <Text style={styles.facilityText}>{item.beds || 1} Beds</Text>
                        </View>
                        <View style={styles.facilityItem}>
                            <FontAwesome5 name="bath" size={hp(2.5)} color={colors.textSecondary} />
                            <Text style={styles.facilityText}>{item.baths || 1} Bath</Text>
                        </View>
                        <View style={styles.facilityItem}>
                            <MaterialIcons name="aspect-ratio" size={hp(3)} color={colors.textSecondary} />
                            <Text style={styles.facilityText}>{item.sqft || 'N/A'} sqft</Text>
                        </View>
                    </View>
                    )}

                </View>
            );
        } else if (activeTab === 'Gallery') {
            return (
                <View style={styles.galleryContainer}>
                    {galleryImages.map((img, index) => (
                        <Touchable accessibilityRole="button" accessibilityLabel={`View photo ${index + 1}`} 
                            key={index} 
                            onPress={() => openImageViewer(index)}
                            activeOpacity={0.8}
                        >
                            <Image source={{ uri: img }} alt={`${item.title} photo`} style={styles.galleryImage} />
                        </Touchable>
                    ))}
                </View>
            );
        } else if (activeTab === 'Review') {
            return (
                <View style={styles.reviewsContainer}>
                    {reviews.map((rev) => (
                        <View key={rev.id} style={styles.reviewItem}>
                            <View style={styles.reviewHeader}>
                                <View style={{flexDirection: 'row', alignItems: 'center', gap: wp(3)}}>
                                   <View style={styles.reviewAvatar}>
                                      <Text style={{color: colors.textInverse, fontWeight: 'bold'}}>{rev.name.charAt(0)}</Text>
                                   </View>
                                   <View>
                                      <Text style={styles.reviewName}>{rev.name}</Text>
                                      <View style={{flexDirection: 'row', gap: 2}}>
                                        {[...Array(5)].map((_, i) => (
                                            <Ionicons key={i} name="star" size={hp(1.4)} color={i < rev.rating ? colors.star : colors.textTertiary} />
                                        ))}
                                      </View>
                                   </View>
                                </View>
                                <Text style={styles.reviewDate}>{rev.date}</Text>
                            </View>
                            <Text style={styles.reviewText}>{rev.comment}</Text>
                        </View>
                    ))}
                </View>
            );
        }
    };

    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        
        {/* IMAGE MODAL */}
        <Modal 
            visible={isViewerVisible} 
            transparent={true} 
            animationType="fade"
            onRequestClose={() => setIsViewerVisible(false)}
        >
            <View style={styles.modalContainer}>
                <Touchable accessibilityRole="button" accessibilityLabel="Close photo viewer" 
                    style={styles.closeButton} 
                    onPress={() => setIsViewerVisible(false)}
                >
                    <Ionicons name="close" size={hp(4)} color={colors.textInverse} />
                </Touchable>

                <FlatList 
                    key={winWidth}
                    data={galleryImages}
                    horizontal
                    pagingEnabled
                    initialScrollIndex={selectedImageIndex}
                    getItemLayout={(data, index) => (
                        {length: winWidth, offset: winWidth * index, index}
                    )}
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.fullScreenImageContainer}>
                            <Image 
                                alt="Property photo"
                                source={{ uri: item }} 
                                style={styles.fullScreenImage} 
                                contentFit="contain" 
                            />
                        </View>
                    )}
                />
            </View>
        </Modal>

        <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(12) }}>
          
          {/* Main Image Header */}
          <ImageBackground source={{ uri: item.image }} style={styles.detailsImage} contentFit="cover">
            <StatusBarScrim />
            <View style={styles.detailsHeaderIcons}>
              <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.iconCircle} onPress={onBack}>
                <Ionicons name="arrow-back" size={hp(3)} color={colors.text} />
              </Touchable>
              <View style={{ flexDirection: 'row', gap: wp(3) }}>
                <Touchable accessibilityRole="button" accessibilityLabel="Share" style={styles.iconCircle} onPress={() => Share.share({ message: `${item.title}, ${item.location}` })}>
                  <Ionicons name="share-social-outline" size={hp(3)} color={colors.text} />
                </Touchable>
              </View>
            </View>
          </ImageBackground>

          {/* Body Content */}
          <View style={styles.detailsBody}>
              
              {/* Tag & Rating */}
              <View style={styles.flexRowBetween}>
                 <View style={[styles.blueTag, { backgroundColor: colors.primarySoft }]}>
                    <Text style={{ color: colors.primaryText, fontWeight: '600', fontSize: TYPE.label }}>
                      {item.type}
                    </Text>
                 </View>
                 {item.type !== 'Scholarship' && (
                   <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <Ionicons name="star" size={hp(2)} color={colors.star} />
                      <Text style={{ fontWeight: 'bold', fontSize: TYPE.body }}>{item.rating}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: TYPE.label }}>(365 reviews)</Text>
                   </View>
                 )}
              </View>

              {/* Title & Address */}
              <Text style={[styles.detailsTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.detailsLocation, { color: colors.textSecondary }]}>{item.location}</Text>

              {/* Tabs */}
              <View style={styles.tabContainer}>
                 {tabs.map(tab => (
                    <Touchable accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }} 
                      key={tab} 
                      style={[styles.tabItem, activeTab === tab && { borderBottomColor: colors.primaryText, borderBottomWidth: 3 }]}
                      onPress={() => setActiveTab(tab)}
                    >
                      <Text maxFontSizeMultiplier={1.3} style={[styles.tabText, activeTab === tab ? { color: colors.primaryText, fontWeight: '700' } : { color: colors.textTertiary }]}>
                          {tab}
                      </Text>
                    </Touchable>
                 ))}
              </View>

              {/* Dynamic Content */}
              {renderContent()}

          </View>
        </ColumnScrollView>

        {/* Bottom Footer - Button Changes based on Type */}
        <View style={styles.footerBar}>
           <View>
              <Text style={{ color: colors.textTertiary, fontSize: TYPE.label, fontWeight: '500' }}>Total Price</Text>
              <Text style={{ color: colors.primaryText, fontSize: TYPE.title, fontWeight: '700' }}>
                 {item.type === 'Scholarship' ? item.price : `₱${item.price}`}
                 {item.type !== 'Scholarship' && <Text style={{ fontSize: TYPE.label, fontWeight: '400' }}> /month</Text>}
              </Text>
           </View>
        </View>
      </View>
    );
  };

const HomeScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const styles = useStyles(stylesMaker);
  const { width: winWidth } = useWindowDimensions();

  // --- STATE ---
  const [activeCategory, setActiveCategory] = useState('House');
  const [searchText, setSearchText] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const closeDetail = React.useCallback(() => setSelectedProperty(null), []);
  useInlineDetailBack(!!selectedProperty, closeDetail);

  // --- DATA ---
  const categories = STUDENT_CATEGORIES;

  const allProperties = STUDENT_PROPERTIES;

  const filteredData = allProperties.filter(item => 
    item.type === activeCategory && 
    (item.title.toLowerCase().includes(searchText.toLowerCase()) || 
     item.location.toLowerCase().includes(searchText.toLowerCase()))
  );

  const nearbyData = filteredData.slice().reverse(); 

  // MAIN RENDER (Conditional)  
  if (selectedProperty) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
         <View style={{ flex: 1 }}>
            <PropertyDetailsScreen item={selectedProperty} onBack={() => setSelectedProperty(null)} />
         </View>
      </SafeAreaView>
    );
  }


  const renderRecommendedCard = ({ item }) => (
    <Touchable accessibilityRole="button" 
      style={styles.cardContainer} 
      activeOpacity={0.9} 
      onPress={() => setSelectedProperty(item)} 
    >
      <View style={styles.cardImageContainer}>
        <Image source={{ uri: item.image }} alt={item.title ?? item.name ?? ''} style={styles.cardImage} />
        <View style={[styles.cardTypeTag, { backgroundColor: colors.primary }]}>
          <Text style={styles.cardTypeText}>{item.type}</Text>
        </View>
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: colors.primaryText }]} numberOfLines={1}>{item.title}</Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-sharp" size={hp(1.8)} color={colors.textTertiary} />
          <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
        </View>
        <View style={styles.priceRow}>
           <Text style={[styles.priceText, { color: colors.accentText }]}>
            {item.type === 'Scholarship' ? item.price : `₱${item.price}`}
            {item.type !== 'Scholarship' && <Text style={styles.priceSubText}> /mo</Text>}
           </Text>
           {item.type !== 'Scholarship' && (
             <View style={styles.ratingBadge}>
               <Ionicons name="star" size={hp(1.6)} color={colors.star} />
               <Text style={styles.ratingText}>{item.rating}</Text>
             </View>
           )}
        </View>
      </View>
    </Touchable>
  );

  const renderNearbyCard = ({ item }) => (
    <Touchable accessibilityRole="button" 
      style={styles.nearbyContainer} 
      activeOpacity={0.9}
      onPress={() => setSelectedProperty(item)} 
    >
      <Image source={{ uri: item.image }} alt={item.title ?? item.name ?? ''} style={styles.nearbyImage} />
      <View style={styles.nearbyContent}>
         <View style={styles.tagRatingRow}>
            <View style={styles.smallTypeTag}>
                <Text style={[styles.smallTypeText, { color: colors.primaryText }]}>{item.type}</Text>
            </View>
            {item.type !== 'Scholarship' && (
              <View style={styles.ratingBadge}>
                 <Ionicons name="star" size={hp(1.6)} color={colors.star} />
                 <Text style={styles.ratingText}>{item.rating}</Text>
              </View>
            )}
         </View>
         <Text style={[styles.nearbyTitle, { color: colors.primaryText }]}>{item.title}</Text>
         <View style={styles.locationRow}>
            <Ionicons name="location-sharp" size={hp(1.6)} color={colors.textTertiary} />
            <Text style={styles.locationText}>{item.location}</Text>
         </View>
         <Text style={[styles.priceTextSmall, { color: colors.accentText }]}>
            {item.type === 'Scholarship' ? item.price : `₱${item.price}`}
         </Text>
      </View>
    </Touchable>
  );

  const renderCategory = ({ item }) => {
    const isActive = activeCategory === item.name;
    return (
      <Touchable accessibilityRole="button" accessibilityState={{ selected: isActive }} 
        style={styles.categoryItem} 
        onPress={() => setActiveCategory(item.name)}
      >
        <View style={[styles.categoryIconContainer, isActive && { backgroundColor: colors.primary }]}>
          <FontAwesome5 name={item.icon} size={hp(2.5)} color={isActive ? colors.textInverse : colors.textSecondary} />
        </View>
        <Text maxFontSizeMultiplier={1.3} style={[styles.categoryText, isActive && { color: colors.primaryText, fontWeight: '700' }]}>{item.name}</Text>
      </Touchable>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1 }}>
        <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Header */}
          <View style={styles.header}>
              <View>
                  <Text style={styles.locationLabel}>Location</Text>
                  <View style={styles.locationRowMain}>
                      <Ionicons name="location" size={hp(2.5)} color={colors.accentText} />
                      <Text style={[styles.locationMainText, { color: colors.primaryText }]}>Indang, Cavite</Text>
                  </View>
              </View>
              <Touchable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.notificationBtn} onPress={() => router.push('/notifications')}>
                 <Ionicons name="notifications-outline" size={hp(3)} color={colors.text} />
              </Touchable>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputWrapper}>
              <Ionicons name="search" size={hp(2.5)} color={colors.textTertiary} />
              <TextInput accessibilityLabel="Search" 
                placeholder="Search" 
                placeholderTextColor={colors.textTertiary}
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
              />
            </View>
          </View>

          {/* Categories */}
          <View style={styles.categoriesContainer}>
            {categories.map((cat) => (
                <View key={cat.id} style={{flex: 1}}>{renderCategory({item: cat})}</View>
            ))}
          </View>

          {/* Recommended */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>Recommended {activeCategory}s</Text>
          </View>
          <FlatList 
            horizontal
            data={filteredData}
            renderItem={renderRecommendedCard}
            keyExtractor={item => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />

          {/* Nearby */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>Nearby {activeCategory}s</Text>
          </View>
          <View style={styles.nearbyList}>
            {nearbyData.map((prop) => (<View key={prop.id}>{renderNearbyCard({item: prop})}</View>))}
          </View>

        </ColumnScrollView>
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;