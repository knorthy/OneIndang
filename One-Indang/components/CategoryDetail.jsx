import React, { useState } from 'react';
import { View, Text, Linking, Share, Alert } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import ColumnScrollView from './ColumnScrollView';
import { hp } from '../helpers/common';
import makeStyles from '../styles/categoryStyles';
import StatusBarScrim from './StatusBarScrim';
import { reportError } from '../services/monitoring';

const ICONS = { ion: Ionicons, mci: MaterialCommunityIcons };
const TABS = ['About', 'Gallery', 'Review'];

// Detail view for one listing of a business category; its own route so back gestures pop it.
export default function CategoryDetail({ config, selectedItem }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('About');
  const filterField = config.filterField ?? 'category';

  const handleCta = (item) => {
    if (item.phone) handleCall(item.phone);
    else Alert.alert('No phone number', `${item.name} has not listed a phone number yet.`);
  };

  const handleShare = async (item) => {
    try {
      await Share.share({ message: config.shareMessage(item), url: item.image });
    } catch (error) { reportError(error, 'category detail'); }
  };

  const handleCall = (phone) => { if (phone) Linking.openURL(`tel:${phone}`); };

  const handleSMS = (phone, name) => {
    if (!phone) return;
    const body = `Hello, I am interested in inquiring about ${name}.`;
    Linking.openURL(`sms:${phone}?body=${body}`).catch(() => Alert.alert('Error', 'Unable to open SMS'));
  };

  const renderAboutTab = () => (
    <View style={{ marginTop: hp(2) }}>
      <View style={styles.amenitiesRow}>
        {config.amenities.map(({ lib, icon, text }) => {
          const Icon = ICONS[lib];
          return (
            <View key={icon} style={styles.amenity}>
              <Icon name={icon} size={22} color={colors.accentText} />
              <Text style={styles.amenityText}>{text(selectedItem)}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>{config.aboutTitle}</Text>
      <Text style={styles.description}>
        {config.about(selectedItem)}
        <Text style={styles.readMore}> Read more</Text>
      </Text>

      <Text style={styles.sectionTitle}>{config.contactTitle}</Text>
      <View style={styles.agentRow}>
        <View style={[styles.agentAvatar, { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }]}>
          <MaterialCommunityIcons name="account" size={26} color={colors.primaryText} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.agentName}>{selectedItem.agent || config.agentFallback}</Text>
          <Text style={styles.agentTitle}>{config.agentRole}</Text>
        </View>
        <View style={styles.agentActions}>
          {config.sms && (
            <Touchable accessibilityRole="button" accessibilityLabel="Send message" style={styles.agentActionBtn} onPress={() => handleSMS(selectedItem.phone, selectedItem.name)}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.accentText} />
            </Touchable>
          )}
          <Touchable accessibilityRole="button" accessibilityLabel={`Call ${selectedItem.name}`} style={styles.agentActionBtn} onPress={() => handleCall(selectedItem.phone)}>
            <Ionicons name={config.callIcon} size={20} color={colors.accentText} />
          </Touchable>
        </View>
      </View>
    </View>
  );

  const renderGalleryTab = () => (
    <View style={styles.galleryGrid}>
      {config.gallery.map((img, index) => (
        <Image key={index} source={{ uri: img }} alt={`${selectedItem.name} photo ${index + 1}`} style={styles.galleryImg} />
      ))}
    </View>
  );

  const renderReviewTab = () => (
    <View style={{ marginTop: hp(2) }}>
      {config.reviews.map((review) => (
        <View key={review.id} style={styles.reviewItem}>
          <View style={styles.reviewHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.reviewAvatar}><Text style={{ color: colors.primaryText, fontWeight: 'bold' }}>{review.user[0]}</Text></View>
              <Text style={styles.reviewUser}>{review.user}</Text>
            </View>
            <Text style={styles.reviewDate}>{review.date}</Text>
          </View>
          <View style={{ flexDirection: 'row', marginBottom: 5, paddingLeft: 52 }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Ionicons key={s} name="star" size={14} color={s <= review.rating ? colors.star : colors.textTertiary} />
            ))}
          </View>
          <Text style={styles.reviewComment}>{review.comment}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.detailContainer}>
      <ColumnScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(15) }}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedItem.image }} alt={selectedItem.name} style={styles.mainImage} />
          <StatusBarScrim />
          <SafeAreaView style={styles.headerOverlay} edges={['top', 'left', 'right']}>
            <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color={colors.primaryText} />
            </Touchable>
            <View style={{ flexDirection: 'row' }}>
              <Touchable accessibilityRole="button" accessibilityLabel="Share" style={[styles.circleBtn, { marginRight: 10 }]} onPress={() => handleShare(selectedItem)}>
                <Ionicons name="share-social-outline" size={20} color={colors.primaryText} />
              </Touchable>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.contentPadding}>
          <View style={styles.rowBetween}>
            <View style={styles.typeBadge}><Text maxFontSizeMultiplier={1.3} style={styles.typeText}>{selectedItem[filterField]}</Text></View>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={16} color={colors.star} />
              <Text style={styles.ratingText}> {selectedItem.rating} ({config.ratingSuffix})</Text>
            </View>
          </View>

          <Text style={styles.title}>{selectedItem.name}</Text>
          <Text style={styles.address}>{selectedItem.location}{config.addressSuffix}</Text>

          <View style={styles.tabContainer}>
            {TABS.map((tab) => (
              <Touchable accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }}
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
              >
                <Text maxFontSizeMultiplier={1.3} style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
              </Touchable>
            ))}
          </View>

          {activeTab === 'About' && renderAboutTab()}
          {activeTab === 'Gallery' && renderGalleryTab()}
          {activeTab === 'Review' && renderReviewTab()}
        </View>
      </ColumnScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>{config.priceLabel}</Text>
          <Text style={styles.priceText}>
            {config.pricePlain ? selectedItem.price : `₱${selectedItem.price} `}
            {config.priceUnit && <Text style={styles.perMonth}>{config.priceUnit}</Text>}
          </Text>
        </View>
        <Touchable accessibilityRole="button"
          style={[styles.bookBtn, { backgroundColor: colors[config.ctaTone] }]}
          onPress={() => handleCta(selectedItem)}
        >
          <Text style={styles.bookBtnText}>{config.cta}</Text>
        </Touchable>
      </View>
    </View>
  );


}
