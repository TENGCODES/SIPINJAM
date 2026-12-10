import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing, typography } from '../../../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabs: { name: string; title: string; icon: IconName; activeIcon: IconName }[] = [
  { name: 'index', title: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  { name: 'inventaris', title: 'Inventaris', icon: 'cube-outline', activeIcon: 'cube' },
  { name: 'peminjaman', title: 'Peminjaman', icon: 'receipt-outline', activeIcon: 'receipt' },
  { name: 'notifikasi', title: 'Notifikasi', icon: 'notifications-outline', activeIcon: 'notifications' },
  { name: 'profil', title: 'Profil', icon: 'person-outline', activeIcon: 'person' },
];

export default function UserLayout() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width > layout.userMaxWidth;

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={({ route }) => {
          const tab = tabs.find((item) => item.name === route.name);
          return {
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.muted,
            tabBarHideOnKeyboard: true,
            tabBarLabelStyle: styles.tabLabel,
            tabBarStyle: [styles.tabBar, { height: 66 + insets.bottom, paddingBottom: Math.max(insets.bottom, spacing.xs) }, isWide && styles.wideTabBar],
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons color={typeof color === 'string' ? color : colors.muted} name={focused ? tab?.activeIcon ?? 'ellipse' : tab?.icon ?? 'ellipse-outline'} size={size} />
            ),
          };
        }}
      >
        {tabs.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
        ))}
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.outline,
    height: 66,
    paddingBottom: spacing.xs,
    paddingTop: spacing.xs,
  },
  tabLabel: {
    ...typography.bodySmall,
    fontSize: 10,
  },
  wideTabBar: {
    alignSelf: 'center',
    borderLeftColor: colors.outline,
    borderLeftWidth: 1,
    borderRightColor: colors.outline,
    borderRightWidth: 1,
    maxWidth: layout.userMaxWidth,
    width: '100%',
  },
});
