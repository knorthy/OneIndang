import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Modal,
  BackHandler
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { hp } from '../../helpers/common';
import { auth } from '../../services/supabase';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { TYPE } from '../../constants/type';


export default function RestaurantDetailsScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const params = useLocalSearchParams();
  const { name = "Jollibee Indang", image, location = "Indang Town Plaza" } = params;

  const [activeTab, setActiveTab] = useState('About');
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { user } = await auth.getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        setCurrentUser(null);
      }
    };
    checkAuth();
  }, []);

  // Handle Hardware Back Button to close Modal
  useEffect(() => {
    const onBackPress = () => {
      if (showAuthModal) {
        setShowAuthModal(false);
        return true; 
      }
      return false; 
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [showAuthModal]);

  const handleOrderNow = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    
    router.push({
        pathname: '/(business)/order',
        params: { name, image } 
    });
  };

  const handleAuthNavigation = (targetPath) => {
    setShowAuthModal(false);
    // PASS REDIRECT PARAMS HERE
    router.push({
        pathname: targetPath,
        params: { 
            redirect: '/(business)/order', // Where to go after login
            name: name,                    // Data needed for order page
            image: image 
        }
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" transparent translucent />
      
      <View style={styles.imageContainer}>
        <Image 
            source={{ uri: image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4' }} 
            style={styles.headerImage} 
        />
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Touchable>
        
        <View style={styles.headerIcons}>
            <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" style={styles.iconBtn}><Ionicons name="heart-outline" size={24} color={colors.text} /></Touchable>
            <Touchable accessibilityRole="button" accessibilityLabel="Share" style={styles.iconBtn}><Ionicons name="share-social-outline" size={24} color={colors.text} /></Touchable>
        </View>
      </View>

      <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleSection}>
            <View style={styles.badge}><Text style={styles.badgeText}>Fast Food</Text></View>
            <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color={colors.star} />
                <Text style={styles.ratingText}>4.8 (Review)</Text>
            </View>
        </View>
        
        <Text style={styles.restaurantName}>{name}</Text>
        <Text style={styles.locationText}>{location}</Text>

        <View style={styles.tabContainer}>
            {['About', 'Gallery', 'Review'].map((tab) => (
                <Touchable accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }} 
                    key={tab} 
                    onPress={() => setActiveTab(tab)}
                    style={[styles.tab, activeTab === tab && styles.activeTab]}
                >
                    <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                </Touchable>
            ))}
        </View>

        <View style={styles.infoRow}>
            <View style={styles.infoItem}>
                <Ionicons name="people-outline" size={20} color={colors.accentText} />
                <Text style={styles.infoText}>100+ Pax</Text>
            </View>
            <View style={styles.infoItem}>
                <Ionicons name="time-outline" size={20} color={colors.accentText} />
                <Text style={styles.infoText}>24/7</Text>
            </View>
            <View style={styles.infoItem}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={20} color={colors.accentText} />
                <Text style={styles.infoText}>Dine-in</Text>
            </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>
            Fast Food • Town Plaza. Serving the community of Indang with fresh ingredients and great flavors. Perfect for family gatherings or quick snacks. 
            <Text style={{color: colors.accentText, fontWeight:'bold'}}> Read more</Text>
        </Text>

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Contact Person</Text>
        <View style={styles.contactRow}>
            <Image source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} style={styles.contactAvatar} />
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.contactName}>Manager On Duty</Text>
                <Text style={styles.contactRole}>Customer Relations</Text>
            </View>
            <Touchable accessibilityRole="button" accessibilityLabel="Send message" style={styles.contactBtn}><Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.accentText} /></Touchable>
            <Touchable accessibilityRole="button" accessibilityLabel="Call" style={styles.contactBtn}><Ionicons name="call-outline" size={22} color={colors.accentText} /></Touchable>
        </View>
      </ColumnScrollView>

      <View style={styles.bottomBar}>
        <View>
            <Text style={styles.avgLabel}>Avg. Cost</Text>
            <Text style={styles.priceText}>₱250 <Text style={styles.perPerson}>/person</Text></Text>
        </View>
        <Touchable accessibilityRole="button" style={styles.orderButton} onPress={handleOrderNow}>
            <Text style={styles.orderButtonText}>Order Now</Text>
        </Touchable>
      </View>

      {/* Auth Modal */}
      <Modal
        visible={showAuthModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAuthModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Touchable accessibilityRole="button" accessibilityLabel="Close" style={styles.modalClose} onPress={() => setShowAuthModal(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Touchable>
            
            <View style={styles.modalIconContainer}>
              <Ionicons name="lock-closed" size={48} color={colors.accentText} />
            </View>
            
            <Text style={styles.modalTitle}>Sign In Required</Text>
            <Text style={styles.modalMessage}>
              Please sign in or create an account to place an order.
            </Text>
            
            <Touchable accessibilityRole="button" 
              style={styles.modalPrimaryBtn}
              onPress={() => handleAuthNavigation('/(tabs)/login')}
            >
              <Text style={styles.modalPrimaryBtnText}>Sign In</Text>
            </Touchable>
            
            <Touchable accessibilityRole="button" 
              style={styles.modalSecondaryBtn}
              onPress={() => handleAuthNavigation('/(tabs)/signup')}
            >
              <Text style={styles.modalSecondaryBtnText}>Create Account</Text>
            </Touchable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  imageContainer: { height: hp(35), width: '100%', position: 'relative' },
  headerImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  backButton: { position: 'absolute', top: 40, left: 20, backgroundColor: colors.surface, padding: 8, borderRadius: 20, elevation: 5 },
  headerIcons: { position: 'absolute', top: 40, right: 20, flexDirection: 'row', gap: 10 },
  iconBtn: { backgroundColor: colors.surface, padding: 8, borderRadius: 20, elevation: 5 },
  
  scrollContent: { padding: 20, paddingBottom: 100 },
  titleSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  badge: { backgroundColor: colors.warningSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: colors.star, fontWeight: 'bold', fontSize: TYPE.caption },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.textSecondary, fontWeight: '600' },
  
  restaurantName: { fontSize: TYPE.display, fontWeight: 'bold', color: colors.text, marginVertical: 5 },
  locationText: { color: colors.textSecondary, fontSize: TYPE.label, marginBottom: 20 },
  
  tabContainer: { flexDirection: 'row', gap: 20, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: 20 },
  tab: { paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: colors.accent },
  tabText: { fontSize: TYPE.body, color: colors.textTertiary, fontWeight: '500' },
  activeTabText: { color: colors.accentText, fontWeight: '700' },
  
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { color: colors.text, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: colors.surfaceSunken, marginBottom: 20 },
  sectionTitle: { fontSize: TYPE.subtitle, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  description: { color: colors.textSecondary, lineHeight: 22 },
  
  contactRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  contactAvatar: { width: 50, height: 50, borderRadius: 25 },
  contactName: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.text },
  contactRole: { color: colors.textSecondary, fontSize: TYPE.caption },
  contactBtn: { backgroundColor: colors.accentSoft, padding: 10, borderRadius: 12, marginLeft: 10 },
  
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: colors.surface, elevation: 20, borderTopWidth: 1, borderTopColor: colors.border },
  avgLabel: { color: colors.textTertiary, fontSize: TYPE.caption },
  priceText: { color: colors.accentText, fontSize: TYPE.heading, fontWeight: 'bold' },
  perPerson: { color: colors.textTertiary, fontSize: TYPE.caption, fontWeight: 'normal' },
  orderButton: { backgroundColor: colors.accent, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 12 },
  orderButtonText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },

  // Auth Modal Styles
  modalOverlay: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: colors.surface, borderRadius: 20, padding: 24, width: '100%', maxWidth: 340, alignItems: 'center' },
  modalClose: { position: 'absolute', top: 12, right: 12, padding: 4 },
  modalIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: TYPE.heading, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  modalMessage: { fontSize: TYPE.label, color: colors.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  modalPrimaryBtn: { backgroundColor: colors.accent, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center', marginBottom: 12 },
  modalPrimaryBtnText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  modalSecondaryBtn: { backgroundColor: colors.surfaceMuted, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center' },
  modalSecondaryBtnText: { color: colors.text, fontWeight: '600', fontSize: TYPE.body },
});