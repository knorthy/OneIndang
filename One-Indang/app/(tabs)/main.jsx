import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  Modal,
  StyleSheet,
} from 'react-native';
import { Image, ImageBackground } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hp, wp } from "../../helpers/common";
import stylesMaker from '../../styles/mainStyles';
import { styles as serviceStylesMaker } from '../../styles/servicesStyles';
import { auth } from '../../services/supabase';
import { E_SERVICES, FEATURED_SERVICES, POPULAR_SERVICES, SERVICE_GUIDES, MAIN_SERVICES } from '../../constants/mainData';
import UserProfileSheet from '../../components/UserProfileSheet';
import * as ImagePicker from 'expo-image-picker';

// Icons
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useColors, useStyles } from '../../hooks/use-colors';
import { useLayout } from '../../hooks/use-layout';
import Touchable from '../../components/Touchable';
import { TYPE } from '../../constants/type';
import { showToast } from '../../components/Toast';

const headerBg = require('../../assets/images/mainbg.webp');

export default function HomeScreen() {
  const colors = useColors();
  const { columnStyle } = useLayout();
  const styles = useStyles(stylesMaker);
  const localStyles = useStyles(makeLocalStyles);
  const serviceStyles = useStyles(serviceStylesMaker);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { isUserLoggedIn } = useLocalSearchParams();
  const [session, setSession] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Profile Image State
  const [profileImage, setProfileImage] = useState(null);

  // Modals State
  const [isPickerVisible, setPickerVisible] = useState(false); // For Profile Pic
  const [isGuestModalVisible, setGuestModalVisible] = useState(false); // For Guest Login/Signup

  // Bottom Sheet ref
  const bottomSheetRef = useRef(null);

  // --- UPDATED: Handle Avatar Press ---
  const handleAvatarPress = useCallback(() => {
    if (isLoggedIn) {
      bottomSheetRef.current?.expand(); // Show menu if logged in
    } else {
      setGuestModalVisible(true); // Show choice modal if guest
    }
  }, [isLoggedIn]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await auth.signOut();
      setSession(null);
      setIsLoggedIn(false);
      setProfileImage(null);
      bottomSheetRef.current?.close();
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  // Open Custom Image Picker
  const handleEditProfile = () => {
    bottomSheetRef.current?.close();
    setPickerVisible(true);
  };

  const openGallery = async () => {
    setPickerVisible(false);
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to your photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const openCamera = async () => {
    setPickerVisible(false);
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to your camera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // Navigation Helpers for Guest Modal
  const handleGuestLogin = () => {
    setGuestModalVisible(false);
    router.push('/login');
  };

  const handleGuestSignup = () => {
    setGuestModalVisible(false);
    router.push('/signup');
  };

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await auth.getSession();
        if (response?.data?.session) {
          setSession(response.data.session);
          setIsLoggedIn(true);
        } else if (response?.session) {
          setSession(response.session);
          setIsLoggedIn(true);
        } else {
          setSession(null);
          setIsLoggedIn(false);
        }
      } catch (e) {
        console.log("Session check error:", e);
      }
    };
    checkUser();
    if (isUserLoggedIn === 'true') setIsLoggedIn(true);

    const { data: authListener } = auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setSession(session);
        setIsLoggedIn(true);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setIsLoggedIn(false);
        setProfileImage(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [isUserLoggedIn]);

  // --- FILTER LOGIC ---
  const filteredPopular = POPULAR_SERVICES.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredEServices = E_SERVICES.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredFeatured = FEATURED_SERVICES.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredGuides = SERVICE_GUIDES.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const renderIcon = (lib, name, size, color) => {
    const iconSize = hp(3.5);
    if (lib === 'MaterialIcons') return <MaterialIcons name={name} size={size || iconSize} color={color} />;
    if (lib === 'FontAwesome5') return <FontAwesome5 name={name} size={size || iconSize} color={color} />;
    return <MaterialCommunityIcons name={name} size={size || iconSize} color={color} />;
  };

  const renderMainIcon = (service) => {
    const { icon, iconName, size } = service;
    const color = colors.accentText;
    if (icon === 'Ionicons') return <Ionicons name={iconName} size={size} color={color} />;
    if (icon === 'MaterialIcons') return <MaterialIcons name={iconName} size={size} color={color} />;
    if (icon === 'MaterialCommunityIcons') return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
    if (icon === 'FontAwesome') return <FontAwesome name={iconName} size={size} color={color} />;
    return null;
  };

  const handleServicePress = (route) => {
    router.push(route);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={colors.statusBar} backgroundColor="transparent" translucent />

      {/* --- MODAL 1: IMAGE PICKER (For Logged In Users) --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isPickerVisible}
        onRequestClose={() => setPickerVisible(false)}
      >
        <Touchable
          style={localStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPickerVisible(false)}
        >
          <View style={localStyles.modalContent}>
            <View style={localStyles.modalHeader}>
              <Text style={localStyles.modalTitle}>Update Profile Photo</Text>
              <Text style={localStyles.modalSubtitle}>Select an option to proceed</Text>
            </View>

            <View style={localStyles.optionsContainer}>
              <Touchable accessibilityRole="button" style={localStyles.optionCard} onPress={openCamera}>
                <View style={[localStyles.iconCircle, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons name="camera" size={28} color={colors.primaryText} />
                </View>
                <Text style={localStyles.optionText}>Take Photo</Text>
              </Touchable>

              <Touchable accessibilityRole="button" style={localStyles.optionCard} onPress={openGallery}>
                <View style={[localStyles.iconCircle, { backgroundColor: colors.accentSoft }]}>
                  <Ionicons name="images" size={28} color={colors.accentText} />
                </View>
                <Text style={localStyles.optionText}>Gallery</Text>
              </Touchable>
            </View>

            <Touchable accessibilityRole="button"
              style={localStyles.cancelButton}
              onPress={() => setPickerVisible(false)}
            >
              <Text style={localStyles.cancelText}>Cancel</Text>
            </Touchable>
          </View>
        </Touchable>
      </Modal>

      {/* --- MODAL 2: GUEST WELCOME (For Guests) --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isGuestModalVisible}
        onRequestClose={() => setGuestModalVisible(false)}
      >
        <Touchable
          style={localStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setGuestModalVisible(false)}
        >
          <View style={localStyles.modalContent}>
            <View style={localStyles.modalHeader}>
              <Text style={localStyles.modalTitle}>Welcome to One Indang</Text>
              <Text style={localStyles.modalSubtitle}>Log in to manage your profile or create an account to get started.</Text>
            </View>

            <View style={localStyles.optionsContainer}>
              <Touchable accessibilityRole="button" style={localStyles.optionCard} onPress={handleGuestLogin}>
                <View style={[localStyles.iconCircle, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons name="log-in" size={28} color={colors.primaryText} />
                </View>
                <Text style={localStyles.optionText}>Log In</Text>
              </Touchable>

              <Touchable accessibilityRole="button" style={localStyles.optionCard} onPress={handleGuestSignup}>
                <View style={[localStyles.iconCircle, { backgroundColor: colors.accentSoft }]}>
                  <Ionicons name="person-add" size={28} color={colors.accentText} />
                </View>
                <Text style={localStyles.optionText}>Sign Up</Text>
              </Touchable>
            </View>

            <Touchable accessibilityRole="button"
              style={localStyles.cancelButton}
              onPress={() => setGuestModalVisible(false)}
            >
              <Text style={localStyles.cancelText}>Maybe Later</Text>
            </Touchable>
          </View>
        </Touchable>
      </Modal>

      {/* --- SCROLLABLE CONTENT --- */}
      <ScrollView keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        bounces={false}
      >
        {/* --- NEW HEADER WITH BACKGROUND IMAGE --- */}
        <ImageBackground
          source={headerBg}
          style={[styles.headerBackground, { paddingTop: insets.top }]}
          contentFit="cover"
        >
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.headerScrim }]} />
          <View style={columnStyle}>
          {/* Header Search Bar */}
          <View style={styles.headerContainer}>
            <View style={styles.searchBarContainer}>
              <Touchable accessibilityRole="button" accessibilityLabel="Account menu" style={styles.avatarButton} onPress={handleAvatarPress}>
                {profileImage && isLoggedIn ? (
                  <Image
                    source={{ uri: profileImage }}
                    style={{ width: 32, height: 32, borderRadius: 16 }}
                  />
                ) : (
                  <Ionicons name="person-circle-outline" size={32} color={colors.primaryText} />
                )}
              </Touchable>

              <View style={styles.searchInput}>
                <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
                <TextInput
                  style={{ flex: 1, color: colors.text, fontSize: TYPE.body, minHeight: 44 }}
                  placeholder="Search services..."
                  placeholderTextColor={colors.textSecondary}
                  accessibilityLabel="Search services"
                  returnKeyType="search"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <Touchable
                    onPress={() => setSearchQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                  </Touchable>
                )}
              </View>
            </View>
          </View>

          {/* Title & Create Account Button */}
          {searchQuery === '' && (
            <View style={{ paddingHorizontal: wp(5), marginBottom: hp(3) }}>
              <Text style={styles.mainTitle}>One Indang</Text>

              {!isLoggedIn && (
                <Touchable accessibilityRole="button"
                  style={styles.createAccountButton}
                  onPress={() => router.push('/signup')}
                >
                  <Text style={styles.createAccountText}>Create your account</Text>
                  <Ionicons name="arrow-forward" size={20} color={colors.accentText} style={styles.arrowIcon} />
                </Touchable>
              )}
            </View>
          )}
        </View>
        </ImageBackground>

        {/* Content Container for the rest of the page */}
        <View style={[styles.scrollContent, { paddingHorizontal: wp(5) }, columnStyle]}>

          {/* --- MAIN GRID --- */}
          {searchQuery === '' && (
            <>
              <Text style={styles.sectionTitle}>What would you like to do?</Text>

              <View style={styles.servicesGrid}>
                {MAIN_SERVICES.map((service) => (
                  <Touchable
                    key={service.route}
                    style={styles.serviceCard}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={service.title}
                    onPress={() => handleServicePress(service.route)}
                  >
                    <View style={styles.serviceIconChip}>{renderMainIcon(service)}</View>
                    <Text style={styles.serviceTitle} numberOfLines={2}>
                      {service.title}
                    </Text>
                  </Touchable>
                ))}
              </View>
            </>
          )}

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: colors.surfaceSunken, marginVertical: 20 }} />

          {/* 1. Popular Services */}
          {filteredPopular.length > 0 && (
            <View style={serviceStyles.section}>
              <Text style={[serviceStyles.sectionTitle, { color: colors.primaryText }]}>Popular Services</Text>
              {searchQuery === '' && <Text style={serviceStyles.sectionSubtitle}>Avail municipal services in just a few taps.</Text>}

              {filteredPopular.map((service) => (
                <Touchable accessibilityRole="button"
                  key={service.id}
                  style={serviceStyles.card}
                  onPress={() => router.push({ pathname: '/(services)/detail', params: { id: service.id } })}
                >
                  <View style={[serviceStyles.cardIconBox, { backgroundColor: colors[service.tone + 'Soft'] }]}>
                    <MaterialCommunityIcons name={service.icon} size={hp(3)} color={colors[service.tone + 'Text']} />
                  </View>
                  <View style={serviceStyles.cardContent}>
                    <Text style={[serviceStyles.cardTitle, { color: colors.text }]}>{service.title}</Text>
                    <Text style={serviceStyles.cardSubtitle}>{service.subtitle}</Text>
                  </View>
                </Touchable>
              ))}
            </View>
          )}

          {/* 2. e-Services */}
          {filteredEServices.length > 0 && (
            <View style={serviceStyles.section}>
              <Text style={[serviceStyles.sectionTitle, { color: colors.primaryText }]}>e-Services</Text>
              <View style={serviceStyles.eServicesGrid}>
                {filteredEServices.map((item) => (
                  <Touchable accessibilityRole="button" key={item.id} style={serviceStyles.eServiceItem} onPress={() => showToast(`${item.title} is not available online yet.`)}>
                    <View style={[serviceStyles.iconBox, { backgroundColor: colors[item.tone + 'Soft'] }]}>
                      <MaterialCommunityIcons name={item.icon} size={hp(3.5)} color={colors[item.tone + 'Text']} />
                    </View>
                    <Text style={[serviceStyles.gridLabel, { color: colors.textSecondary }]}>{item.title}</Text>
                  </Touchable>
                ))}
                {filteredEServices.length === 1 && <View style={{ width: '30%' }} />}
                {filteredEServices.length === 1 && <View style={{ width: '30%' }} />}
              </View>
            </View>
          )}

          {/* 3. Featured Services */}
          {filteredFeatured.length > 0 && (
            <View style={serviceStyles.section}>
              <Text style={[serviceStyles.sectionTitle, { color: colors.primaryText }]}>Featured Services</Text>
              <View style={serviceStyles.featuredGrid}>
                {filteredFeatured.map((item) => (
                  <Touchable accessibilityRole="button"
                    key={item.id}
                    style={serviceStyles.featuredCard}
                    onPress={() => router.push({ pathname: '/(services)/detail', params: { id: item.id } })}
                  >
                    <View style={serviceStyles.featuredIconContainer}>
                      {renderIcon(item.library, item.icon, hp(3.5), colors[item.tone + 'Text'])}
                    </View>
                    <Text style={[serviceStyles.featuredTitle, { color: colors.textSecondary }]}>{item.title}</Text>
                  </Touchable>
                ))}
                {filteredFeatured.length % 2 !== 0 && <View style={serviceStyles.featuredCardHidden} />}
              </View>
            </View>
          )}

          {/* 4. Guide to All Services */}
          {filteredGuides.length > 0 && (
            <View style={serviceStyles.section}>
              <Text style={[serviceStyles.sectionTitle, { color: colors.primaryText }]}>Guide to All Services</Text>
              <View style={serviceStyles.listContainer}>
                {filteredGuides.map((guide) => (
                  <Touchable accessibilityRole="button"
                    key={guide.id}
                    style={serviceStyles.listItem}
                    onPress={() => router.push({ pathname: '/(services)/guide', params: { categoryId: guide.id } })}
                  >
                    <Text style={[serviceStyles.listItemText, { color: colors.text }]}>{guide.title}</Text>
                    <Ionicons name="chevron-forward" size={hp(2.5)} color={colors.accentText} />
                  </Touchable>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: hp(10) }} />
        </View>
      </ScrollView>

      {/* User Profile Bottom Sheet */}
      {isLoggedIn && (
        <UserProfileSheet
          ref={bottomSheetRef}
          onEditProfile={handleEditProfile}
          onLogout={handleLogout}
        />
      )}
    </View>
  );
}

// --- MODAL STYLES ---
const makeLocalStyles = (colors) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    elevation: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: TYPE.title,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: TYPE.label,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  optionCard: {
    width: '47%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionText: {
    fontSize: TYPE.label,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  cancelButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: TYPE.body,
    fontWeight: '600',
    color: colors.textSecondary,
  }
});