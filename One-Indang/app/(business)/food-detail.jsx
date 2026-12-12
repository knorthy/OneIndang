import React, { useState, useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth } from '../../services/supabase';

import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import AuthRequiredModal from '../../components/AuthRequiredModal';
import StatusBarScrim from '../../components/StatusBarScrim';
import makeStyles from '../../styles/foodStyles';
import { hp } from '../../helpers/common';
import { FOOD_DATA } from '../../constants/foodData';

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams();
  const selectedItem = FOOD_DATA.find((f) => String(f.id) === String(id));
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('About');
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [overImage, setOverImage] = useState(true); // header still sits on the photo
  const insets = useSafeAreaInsets();

  useEffect(() => {
    auth.getCurrentUser().then(({ user }) => setCurrentUser(user)).catch(() => setCurrentUser(null));
  }, []);

  const handleGoToCart = () => router.push('/(business)/cart');

  if (!selectedItem) {
    return (
      <View style={styles.container}>
        <Text style={{ padding: 20, color: colors.text }}>This place could not be found.</Text>
      </View>
    );
  }

  const headerBgOpacity = scrollY.interpolate({
        inputRange: [0, 150],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    return (
    <View style={styles.detailContainer}>
        {/* FIXED HEADER UI */}
        <StatusBarScrim over={overImage} />
        <View style={[styles.fixedHeaderWrapper, { paddingTop: insets.top + 10 }]}>
            <Animated.View style={[styles.headerBackground, { opacity: headerBgOpacity }]} />
            <View style={styles.headerNav}>
                <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
                </Touchable>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" accessibilityState={{ selected: !!isFavorite }} style={styles.circleBtn} onPress={() => setIsFavorite(!isFavorite)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? colors.accentText : colors.primaryText} />
                    </Touchable>
                    <Touchable accessibilityRole="button" accessibilityLabel="Open cart" style={styles.circleBtn} onPress={handleGoToCart} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="cart-outline" size={24} color={colors.primaryText} />
                    </Touchable>
                </View>
            </View>
        </View>

        <Animated.ScrollView 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={{ paddingBottom: hp(15) }}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true, listener: (e) => setOverImage(e.nativeEvent.contentOffset.y < 100) })}
            scrollEventThrottle={16}
        >
          <View style={styles.imageContainer}>
            <Image source={selectedItem.image} alt={selectedItem.name} style={styles.mainImage} />
          </View>

          <View style={styles.contentPadding}>
            <View style={styles.rowBetween}>
              <View style={styles.typeBadge}><Text maxFontSizeMultiplier={1.3} style={styles.typeText}>{selectedItem.category}</Text></View>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color={colors.star} />
                <Text style={styles.ratingText}> {selectedItem.rating} (Review)</Text>
              </View>
            </View>

            <Text style={styles.title}>{selectedItem.name}</Text>
            <Text style={styles.address}>{selectedItem.location}</Text>

            <View style={styles.tabContainer}>
              {['About', 'Gallery', 'Review'].map((tab) => (
                <Touchable accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }} key={tab} onPress={() => setActiveTab(tab)} style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                </Touchable>
              ))}
            </View>

            <View style={styles.amenitiesRow}>
              <View style={styles.amenity}>
                <Ionicons name="people-outline" size={22} color={colors.accentText} />
                <Text style={styles.amenityText}>{selectedItem?.capacity} Pax</Text>
              </View>
              <View style={styles.amenity}>
                <MaterialCommunityIcons name="clock-outline" size={22} color={colors.accentText} />
                <Text style={styles.amenityText}>{selectedItem?.time}</Text>
              </View>
              <View style={styles.amenity}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={22} color={colors.accentText} />
                <Text style={styles.amenityText}>Dine-in</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {selectedItem.desc} 
              <Text style={styles.readMore}> Read more</Text>
            </Text>

          </View>
        </Animated.ScrollView>

        <View style={styles.footer}>
          <View>
            <Text style={styles.footerLabel}>Avg. Cost</Text>
            <Text style={styles.priceText}>₱{selectedItem.price} <Text style={styles.perMonth}>/person</Text></Text>
          </View>
          <Touchable accessibilityRole="button" 
            style={[styles.bookBtn, {backgroundColor: colors.accent}]}
            onPress={() => {
              // Check if user is authenticated
              if (!currentUser) {
                setShowAuthModal(true);
                return;
              }
              router.push({
                pathname: '/(business)/order', 
                params: { name: selectedItem.name }
              });
            }}
          >
            <Text style={styles.bookBtnText}>Order Now</Text>
          </Touchable>
        </View>

        <AuthRequiredModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} message="Please sign in or create an account to place an order." />
      </View>
    );
}
