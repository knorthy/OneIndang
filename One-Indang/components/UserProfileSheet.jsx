import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { hp, wp } from '../helpers/common';
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { TYPE } from '../constants/type';

const UserProfileSheet = React.forwardRef(
  ({ onEditProfile, onLogout }, ref) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
    
    const snapPoints = useMemo(() => ['25%'], []); 

    const handleEditPress = useCallback(() => {
      onEditProfile?.();
    }, [onEditProfile]);

    const handleLogoutPress = useCallback(() => {
      onLogout?.();
    }, [onLogout]);

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        backgroundStyle={styles.background}
        handleIndicatorStyle={styles.indicator}
      >
        <BottomSheetView style={styles.container}>
          
          <Touchable accessibilityRole="button"
            style={styles.button}
            onPress={handleEditPress}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="edit"
              size={hp(2.5)}
              color={colors.primaryText || colors.text} 
              style={styles.icon}
            />
            <Text style={styles.buttonText}>Edit Profile</Text>
          </Touchable>

          <Touchable accessibilityRole="button"
            style={[styles.button, styles.logoutButton]}
            onPress={handleLogoutPress}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="logout"
              size={hp(2.5)}
              color={colors.accentText}
              style={styles.icon}
            />
            <Text style={[styles.buttonText, styles.logoutText]}>Logout</Text>
          </Touchable>
          
        </BottomSheetView>
      </BottomSheet>
    );
  }
);

UserProfileSheet.displayName = 'UserProfileSheet';

const makeStyles = (colors) => StyleSheet.create({
  background: {
    backgroundColor: colors.surface,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  indicator: {
    backgroundColor: colors.surfaceSunken,
    width: wp(10),
    height: 4,
  },
  container: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(3),
    flex: 1, 
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2),
    paddingHorizontal: wp(7),
    marginVertical: hp(1),
    borderRadius: 20,
    backgroundColor: colors.surfaceMuted,
  },
  logoutButton: {
    backgroundColor: colors.accentSoft,
  },
  icon: {
    marginRight: wp(4),
  },
  buttonText: {
    fontSize: TYPE.body,
    fontWeight: '600',
    color: colors.text || colors.text,
  },
  logoutText: {
    color: colors.accentText,
  },
});

export default UserProfileSheet;