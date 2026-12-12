import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Platform,
  StatusBar,
  Modal
} from 'react-native';
import { Image, ImageBackground } from 'expo-image';
import { Ionicons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

// Importing your helpers
import { hp, wp } from '../../helpers/common';

// Importing student data constants
import { STUDENT_CATEGORIES, STUDENT_PROPERTIES, GALLERY_IMAGES, MOCK_REVIEWS } from '../../constants/studentData';
import { styles as stylesMaker, SCREEN_WIDTH, SCREEN_HEIGHT } from '../../styles/studmainStyles.js';
import { useColors, useStyles } from '../../hooks/use-colors';

const HomeScreen = () => {
  const colors = useColors();
  const styles = useStyles(stylesMaker);

  // --- STATE ---
  const [activeCategory, setActiveCategory] = useState('House');
  const [searchText, setSearchText] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);

  // --- DATA ---
  const categories = STUDENT_CATEGORIES;

  const allProperties = STUDENT_PROPERTIES;

  const filteredData = allProperties.filter(item => 
    item.type === activeCategory && 
    (item.title.toLowerCase().includes(searchText.toLowerCase()) || 
     item.location.toLowerCase().includes(searchText.toLowerCase()))
  );

  const nearbyData = filteredData.slice().reverse(); 

  // COMPONENT: PROPERTY DETAILS PAGE
  const PropertyDetailsScreen = ({ item, onBack }) => {
    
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

                    {/* Description */}
                    <Text style={styles.descriptionTitle}>Description</Text>
                    <Text style={styles.descriptionText}>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                        <Text style={{ color: colors.primaryText, fontWeight: '700' }}> Read more</Text>
                    </Text>

                    {/* DYNAMIC PROVIDER / AGENT SECTION */}
                    {item.type === 'Scholarship' ? (
                        // SCHOLARSHIP PROVIDER LAYOUT
                        <>
                             <Text style={styles.descriptionTitle}>Scholarship Provider</Text>
                             <View style={styles.agentContainer}>
                                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: wp(3) }}>
                                     {/* Generic University/Institution Icon */}
                                     <View style={[styles.agentImage, { backgroundColor: colors.surfaceMuted, justifyContent:'center', alignItems:'center' }]}>
                                         <FontAwesome5 name="university" size={hp(2.5)} color={colors.primaryText} />
                                     </View>
                                     <View>
                                     <Text style={{ fontWeight: '700', fontSize: hp(2), color: colors.text }}>Student Affairs</Text>
                                     <Text style={{ color: colors.textSecondary, fontSize: hp(1.6) }}>Gov / Agency</Text>
                                     </View>
                                 </View>
                                 <View style={{ flexDirection: 'row', gap: wp(4) }}>
                                     <TouchableOpacity accessibilityRole="button" accessibilityLabel="Send email" style={styles.agentBtn}>
                                        <Ionicons name="mail-outline" size={hp(2.5)} color={colors.textInverse} />
                                     </TouchableOpacity>
                                     <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open website" style={styles.agentBtn}>
                                        <Ionicons name="globe-outline" size={hp(2.5)} color={colors.textInverse} />
                                     </TouchableOpacity>
                                 </View>
                             </View>
                        </>
                    ) : (
                        // REAL ESTATE AGENT LAYOUT
                        <>
                            <Text style={styles.descriptionTitle}>Listing Agent</Text>
                            <View style={styles.agentContainer}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: wp(3) }}>
                                    <Image 
                                    source={{ uri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80' }} 
                                    style={styles.agentImage}
                                    />
                                    <View>
                                    <Text style={{ fontWeight: '700', fontSize: hp(2), color: colors.text }}>John Doe</Text>
                                    <Text style={{ color: colors.textSecondary, fontSize: hp(1.6) }}>Owner</Text>
                                    </View>
                                </View>
                                <View style={{ flexDirection: 'row', gap: wp(4) }}>
                                    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Send message" style={styles.agentBtn}>
                                    <Ionicons name="chatbubble-ellipses-outline" size={hp(2.5)} color={colors.textInverse} />
                                    </TouchableOpacity>
                                    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Call" style={styles.agentBtn}>
                                    <Ionicons name="call-outline" size={hp(2.5)} color={colors.textInverse} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </>
                    )}
                </View>
            );
        } else if (activeTab === 'Gallery') {
            return (
                <View style={styles.galleryContainer}>
                    {galleryImages.map((img, index) => (
                        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`View photo ${index + 1}`} 
                            key={index} 
                            onPress={() => openImageViewer(index)}
                            activeOpacity={0.8}
                        >
                            <Image source={{ uri: img }} style={styles.galleryImage} />
                        </TouchableOpacity>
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
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close photo viewer" 
                    style={styles.closeButton} 
                    onPress={() => setIsViewerVisible(false)}
                >
                    <Ionicons name="close" size={hp(4)} color={colors.textInverse} />
                </TouchableOpacity>

                <FlatList 
                    data={galleryImages}
                    horizontal
                    pagingEnabled
                    initialScrollIndex={selectedImageIndex}
                    getItemLayout={(data, index) => (
                        {length: SCREEN_WIDTH, offset: SCREEN_WIDTH * index, index}
                    )}
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.fullScreenImageContainer}>
                            <Image 
                                source={{ uri: item }} 
                                style={styles.fullScreenImage} 
                                contentFit="contain" 
                            />
                        </View>
                    )}
                />
            </View>
        </Modal>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(12) }}>
          
          {/* Main Image Header */}
          <ImageBackground source={{ uri: item.image }} style={styles.detailsImage} contentFit="cover">
            <View style={styles.detailsHeaderIcons}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Go back" style={styles.iconCircle} onPress={onBack}>
                <Ionicons name="arrow-back" size={hp(3)} color={colors.text} />
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: wp(3) }}>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Share" style={styles.iconCircle}>
                  <Ionicons name="share-social-outline" size={hp(3)} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>

          {/* Body Content */}
          <View style={styles.detailsBody}>
              
              {/* Tag & Rating */}
              <View style={styles.flexRowBetween}>
                 <View style={[styles.blueTag, { backgroundColor: colors.primarySoft }]}>
                    <Text style={{ color: colors.primaryText, fontWeight: '600', fontSize: hp(1.6) }}>
                      {item.type}
                    </Text>
                 </View>
                 {item.type !== 'Scholarship' && (
                   <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <Ionicons name="star" size={hp(2)} color={colors.star} />
                      <Text style={{ fontWeight: 'bold', fontSize: hp(1.8) }}>{item.rating}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: hp(1.6) }}>(365 reviews)</Text>
                   </View>
                 )}
              </View>

              {/* Title & Address */}
              <Text style={[styles.detailsTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.detailsLocation, { color: colors.textSecondary }]}>{item.location}</Text>

              {/* Tabs */}
              <View style={styles.tabContainer}>
                 {tabs.map(tab => (
                    <TouchableOpacity accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }} 
                      key={tab} 
                      style={[styles.tabItem, activeTab === tab && { borderBottomColor: colors.primaryText, borderBottomWidth: 3 }]}
                      onPress={() => setActiveTab(tab)}
                    >
                      <Text style={[styles.tabText, activeTab === tab ? { color: colors.primaryText, fontWeight: '700' } : { color: colors.textTertiary }]}>
                          {tab}
                      </Text>
                    </TouchableOpacity>
                 ))}
              </View>

              {/* Dynamic Content */}
              {renderContent()}

          </View>
        </ScrollView>

        {/* Bottom Footer - Button Changes based on Type */}
        <View style={styles.footerBar}>
           <View>
              <Text style={{ color: colors.textTertiary, fontSize: hp(1.6), fontWeight: '500' }}>Total Price</Text>
              <Text style={{ color: colors.primaryText, fontSize: hp(2.5), fontWeight: '700' }}>
                 {item.type === 'Scholarship' ? item.price : `₱${item.price}`}
                 {item.type !== 'Scholarship' && <Text style={{ fontSize: hp(1.6), fontWeight: '400' }}> /month</Text>}
              </Text>
           </View>
           <TouchableOpacity accessibilityRole="button" style={[styles.bookBtn, { backgroundColor: colors.primary }]}>
              {/* Conditional Button Text */}
              <Text style={styles.bookBtnText}>
                  {item.type === 'Scholarship' ? 'Apply' : 'Chat'}
              </Text>
           </TouchableOpacity>
        </View>
      </View>
    );
  };

  // MAIN RENDER (Conditional)  
  if (selectedProperty) {
    return (
      <SafeAreaView style={styles.container}>
         <View style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, flex: 1 }}>
            <PropertyDetailsScreen item={selectedProperty} onBack={() => setSelectedProperty(null)} />
         </View>
      </SafeAreaView>
    );
  }


  const renderRecommendedCard = ({ item }) => (
    <TouchableOpacity accessibilityRole="button" 
      style={styles.cardContainer} 
      activeOpacity={0.9} 
      onPress={() => setSelectedProperty(item)} 
    >
      <View style={styles.cardImageContainer}>
        <Image source={{ uri: item.image }} style={styles.cardImage} />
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
    </TouchableOpacity>
  );

  const renderNearbyCard = ({ item }) => (
    <TouchableOpacity accessibilityRole="button" 
      style={styles.nearbyContainer} 
      activeOpacity={0.9}
      onPress={() => setSelectedProperty(item)} 
    >
      <Image source={{ uri: item.image }} style={styles.nearbyImage} />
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
    </TouchableOpacity>
  );

  const renderCategory = ({ item }) => {
    const isActive = activeCategory === item.name;
    return (
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: isActive }} 
        style={styles.categoryItem} 
        onPress={() => setActiveCategory(item.name)}
      >
        <View style={[styles.categoryIconContainer, isActive && { backgroundColor: colors.primary }]}>
          <FontAwesome5 name={item.icon} size={hp(2.5)} color={isActive ? colors.textInverse : colors.textSecondary} />
        </View>
        <Text style={[styles.categoryText, isActive && { color: colors.primaryText, fontWeight: '700' }]}>{item.name}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Header */}
          <View style={styles.header}>
              <View>
                  <Text style={styles.locationLabel}>Location</Text>
                  <View style={styles.locationRowMain}>
                      <Ionicons name="location" size={hp(2.5)} color={colors.accentText} />
                      <Text style={[styles.locationMainText, { color: colors.primaryText }]}>Indang, Cavite</Text>
                  </View>
              </View>
              <View style={styles.notificationBtn}>
                 <Ionicons name="notifications-outline" size={hp(3)} color={colors.text} />
                 <View style={[styles.notificationDot, { backgroundColor: colors.accent }]} />
              </View>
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
            <TouchableOpacity accessibilityRole="button"><Text style={[styles.seeAllText, { color: colors.accentText }]}>See all</Text></TouchableOpacity>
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
            <TouchableOpacity accessibilityRole="button"><Text style={[styles.seeAllText, { color: colors.accentText }]}>See all</Text></TouchableOpacity>
          </View>
          <View style={styles.nearbyList}>
            {nearbyData.map((prop) => (<View key={prop.id}>{renderNearbyCard({item: prop})}</View>))}
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;