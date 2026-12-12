import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, Linking, Share, Alert, BackHandler } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import ColumnScrollView from './ColumnScrollView';
import { hp } from '../helpers/common';
import makeStyles from '../styles/categoryStyles';

const ICONS = { ion: Ionicons, mci: MaterialCommunityIcons };
const TABS = ['About', 'Gallery', 'Review'];

// One list-and-detail screen for every business category. `config` (constants/categoryConfigs.js)
// supplies the data, labels and the few per-category extras; see that file for the fields.
export default function CategoryScreen({ config }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('About');
  const filterField = config.filterField ?? 'category';

  // Hardware back closes the detail view before leaving the screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!selectedItem) return false;
      setSelectedItem(null);
      return true;
    });
    return () => sub.remove();
  }, [selectedItem]);

  // The primary buttons have no backend yet; they keep the placeholder the screens always had.
  const handleCta = () => Alert.alert('Coming Soon', 'This feature is not available coming soon...');

  const handleShare = async (item) => {
    try {
      await Share.share({ message: config.shareMessage(item), url: item.image });
    } catch (error) { console.log(error.message); }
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
        <Image source={{ uri: `https://i.pravatar.cc/150?u=${config.avatarSeed}` }} style={styles.agentAvatar} />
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
        <Image key={index} source={{ uri: img }} style={styles.galleryImg} />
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

  const renderDetails = () => (
    <View style={styles.detailContainer}>
      <ColumnScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(15) }}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedItem.image }} style={styles.mainImage} />
          <SafeAreaView style={styles.headerOverlay} edges={['top', 'left', 'right']}>
            <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={() => setSelectedItem(null)}>
              <Ionicons name="arrow-back" size={20} color={colors.primaryText} />
            </Touchable>
            <View style={{ flexDirection: 'row' }}>
              <Touchable accessibilityRole="button" accessibilityLabel="Share" style={[styles.circleBtn, { marginRight: 10 }]} onPress={() => handleShare(selectedItem)}>
                <Ionicons name="share-social-outline" size={20} color={colors.primaryText} />
              </Touchable>
              <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" style={styles.circleBtn}>
                <Ionicons name="heart-outline" size={20} color={colors.accentText} />
              </Touchable>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.contentPadding}>
          <View style={styles.rowBetween}>
            <View style={styles.typeBadge}><Text style={styles.typeText}>{selectedItem[filterField]}</Text></View>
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
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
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
          onPress={handleCta}
        >
          <Text style={styles.bookBtnText}>{config.cta}</Text>
        </Touchable>
      </View>
    </View>
  );

  const filteredData = useMemo(() => {
    const category = config.filters[activeIndex];
    const q = searchQuery.toLowerCase();
    return config.data.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q);
      return matchesSearch && (category === 'All' || item[filterField] === category);
    });
  }, [config, filterField, searchQuery, activeIndex]);

  const renderList = () => (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />

      <ColumnScrollView stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(5) }}>
        <View style={styles.headerBox}>
          <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
          </Touchable>
          <Text style={styles.headerTitle}>{config.title}</Text>
        </View>

        <View style={styles.stickyContainer}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <TextInput accessibilityLabel={config.searchLabel}
                placeholder={`${config.searchLabel}...`}
                style={styles.searchInput}
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <Ionicons name={config.searchIcon} size={20} color={colors.primaryText} />
            </View>
          </View>

          <View style={styles.filterRowContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
              {config.filters.map((filter, index) => (
                <Touchable accessibilityRole="button" accessibilityState={{ selected: activeIndex === index }}
                  key={filter}
                  onPress={() => setActiveIndex(index)}
                  style={[
                    styles.filterPill,
                    config.accentBorder && { borderColor: colors[config.accentBorder] },
                    activeIndex === index && styles.activePill,
                  ]}
                >
                  <Text style={[styles.filterText, activeIndex === index && styles.activeFilterText]}>{filter}</Text>
                </Touchable>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.listContent}>
          {filteredData.map((item) => (
            <Touchable accessibilityRole="button" key={item.id} style={styles.itemContainer} activeOpacity={0.8} onPress={() => setSelectedItem(item)}>
              <View style={styles.imageWrapper}>
                <Image source={{ uri: item.image }} style={styles.bizImage} />
                {item.verified && (
                  <View style={styles.checkBadge}>
                    <Ionicons name={config.verifiedIcon} size={14} color={colors.accentText} />
                  </View>
                )}
              </View>

              <View style={styles.infoWrapper}>
                <View style={styles.titleRow}>
                  <Text style={styles.bizName} numberOfLines={1}>{item.name}</Text>
                  {item.tag && (
                    <View style={styles.labelBadge}><Text style={styles.labelText}>{item.tag}</Text></View>
                  )}
                </View>
                <Text style={styles.bizSub} numberOfLines={1}>{item.sub}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={14} color={colors[config.locationIconTone ?? 'textTertiary']} />
                  <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.ratingTextSmall}>{item.rating} ★  •  {item.distance}</Text>
                  <Ionicons name="heart-outline" size={22} color={colors.accentText} />
                </View>
              </View>
            </Touchable>
          ))}
        </View>
      </ColumnScrollView>
    </SafeAreaView>
  );

  return selectedItem ? renderDetails() : renderList();
}
