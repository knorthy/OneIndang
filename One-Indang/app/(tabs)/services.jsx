import React, { useState } from 'react';
import { 
  Text, 
  View, 
  TextInput, 
  StatusBar,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { hp, wp } from '../../helpers/common';
import { styles as stylesMaker } from '../../styles/servicesStyles';
import { SERVICES_CONTENT } from '../../constants/servicesData';
import { useContent } from '../../hooks/use-content';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../../components/Toast';
import CitizenGuide from '../../components/CitizenGuide';

export default function ServicesScreen() {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const [searchQuery, setSearchQuery] = useState('');
  const { popular: POPULAR_SERVICES, eServices: E_SERVICES, featured: FEATURED_SERVICES, guides: SERVICE_GUIDES } = useContent('services', SERVICES_CONTENT);
  const params = useLocalSearchParams();
  const [tab, setTab] = useState(params.tab === 'citizen' ? 'citizen' : 'services');

  // --- FILTER LOGIC ---
  const filteredPopular = POPULAR_SERVICES.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredEServices = E_SERVICES.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFeatured = FEATURED_SERVICES.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGuides = SERVICE_GUIDES.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper to render icons dynamically
  const renderIcon = (lib, name, size, color) => {
    const iconSize = hp(3.5); 
    if (lib === 'MaterialIcons') return <Ionicons name={name} size={size || iconSize} color={color} />;
    if (lib === 'FontAwesome5') return <FontAwesome5 name={name} size={size || iconSize} color={color} />;
    return <MaterialCommunityIcons name={name} size={size || iconSize} color={color} />;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Note: We removed Stack.Screen here because _layout handles it now */}
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services</Text>
        <Touchable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.notificationBtn} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={hp(3)} color={colors.primaryText} />
        </Touchable>
      </View>

      <View accessibilityRole="tablist" style={styles.segmented}>
        {[['services', 'Services'], ['citizen', 'Citizen Guide']].map(([key, label]) => (
          <Touchable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            style={[styles.segment, tab === key && styles.segmentActive]}
            onPress={() => setTab(key)}
          >
            <Text style={[styles.segmentText, tab === key && styles.segmentTextActive]}>{label}</Text>
          </Touchable>
        ))}
      </View>

      {tab === 'citizen' ? (
        <ColumnScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <CitizenGuide />
          <View style={{ height: hp(4) }} />
        </ColumnScrollView>
      ) : (
        <ColumnScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={hp(2.5)} color={colors.textTertiary} style={styles.searchIcon} />
            <TextInput accessibilityLabel="Search" 
              style={styles.searchInput} 
              placeholder="Search..." 
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={text => setSearchQuery(text)}
            />
            {searchQuery.length > 0 && (
              <Touchable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearchQuery('')}>
                 <Ionicons name="close-circle" size={hp(2.5)} color={colors.textTertiary} />
              </Touchable>
            )}
          </View>
  
          {/* 1. Popular Services (Hide if no matches) */}
          {filteredPopular.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Services</Text>
              {searchQuery === '' && (
                <Text style={styles.sectionSubtitle}>Avail municipal services in just a few taps.</Text>
              )}
  
              {filteredPopular.map((service) => (
                <Touchable accessibilityRole="button" 
                  key={service.id} 
                  style={styles.card}
                  onPress={() => router.push({
                    pathname: '/(services)/detail',
                    params: { id: service.id }
                  })}
                >
                  <View style={[styles.cardIconBox, { backgroundColor: colors[service.tone + 'Soft'] }]}>
                    <MaterialCommunityIcons name={service.icon} size={hp(3)} color={colors[service.tone + 'Text']} />
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{service.title}</Text>
                    <Text style={styles.cardSubtitle}>{service.subtitle}</Text>
                  </View>
                </Touchable>
              ))}
            </View>
          )}
  
          {/* 2. e-Services (Hide if no matches) */}
          {filteredEServices.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>e-Services</Text>
              {searchQuery === '' && (
                <Text style={styles.sectionSubtitle}>Online applications are not available yet.</Text>
              )}
              <View style={styles.eServicesGrid}>
                {filteredEServices.map((item) => (
                  <Touchable accessibilityRole="button" key={item.id} style={styles.eServiceItem} onPress={() => showToast(`${item.title} is not available online yet.`)}>
                    <View style={[styles.iconBox, { backgroundColor: colors[item.tone + 'Soft'] }]}>
                      <MaterialCommunityIcons name={item.icon} size={hp(3.5)} color={colors[item.tone + 'Text']} />
                    </View>
                    <Text maxFontSizeMultiplier={1.3} style={styles.gridLabel}>{item.title}</Text>
                  </Touchable>
                ))}
                {/* Spacer views to keep grid alignment if filtering leaves gaps (optional, but good for flex) */}
                {filteredEServices.length === 1 && <View style={{width: wp(28)}} />} 
                {filteredEServices.length === 1 && <View style={{width: wp(28)}} />} 
              </View>
            </View>
          )}
  
          {/* 3. Featured Services (Hide if no matches) */}
          {filteredFeatured.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Featured Services</Text>
              {searchQuery === '' && (
                <Text style={styles.sectionSubtitle}>Quick guides and forms for essential services.</Text>
              )}
              
              <View style={styles.featuredGrid}>
                {filteredFeatured.map((item) => (
                  <Touchable accessibilityRole="button" 
                    key={item.id} 
                    style={styles.featuredCard}
                    onPress={() => router.push({ pathname: '/(services)/detail', params: { id: item.id } })}
                  >
                     <View style={styles.featuredIconContainer}>
                        {renderIcon(item.library, item.icon, hp(3.5), colors[item.tone + 'Text'])}
                     </View>
                     <Text style={styles.featuredTitle}>{item.title}</Text>
                  </Touchable>
                ))}
                {/* Keep grid aligned if only 1 item matches */}
                {filteredFeatured.length % 2 !== 0 && <View style={styles.featuredCardHidden} />}
              </View>
            </View>
          )}
  
          {/* 4. Guide to All Services (Hide if no matches) */}
          {filteredGuides.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Guide to All Services</Text>
              {searchQuery === '' && (
                <Text style={styles.sectionSubtitle}>Requirements and procedures for availing City Services.</Text>
              )}
              
              <View style={styles.listContainer}>
                {filteredGuides.map((guide) => (
                  <Touchable accessibilityRole="button" 
                    key={guide.id} 
                    style={styles.listItem}
                    onPress={() => router.push({
                      pathname: '/(services)/guide',
                      params: { categoryId: guide.id }
                    })}
                  >
                    <Text style={styles.listItemText}>{guide.title}</Text>
                    <Ionicons name="chevron-forward" size={hp(2.5)} color={colors.textSecondary} />
                  </Touchable>
                ))}
              </View>
            </View>
          )}
  
          {/* No Results Found State */}
          {searchQuery.length > 0 && 
           filteredPopular.length === 0 && 
           filteredEServices.length === 0 && 
           filteredFeatured.length === 0 && 
           filteredGuides.length === 0 && (
            <View style={{ alignItems: 'center', marginTop: hp(5) }}>
              <Ionicons name="search-outline" size={hp(8)} color={colors.textTertiary} />
              <Text style={{ color: colors.textTertiary, marginTop: 10 }}>No services found matching &ldquo;{searchQuery}&rdquo;</Text>
            </View>
          )}
  
          <View style={{ height: hp(10) }} />
        </ColumnScrollView>
      )}
    </SafeAreaView>
  );
}