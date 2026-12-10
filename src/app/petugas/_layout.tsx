import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors, typography } from '../../../constants/theme';

export default function StaffLayout() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { ...typography.bodySmall, fontSize: 10 }, tabBarHideOnKeyboard: true, tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.outline } }}>
    <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: ({ color }) => <Ionicons color={typeof color === 'string' ? color : colors.primary} name="grid-outline" size={23} /> }} />
    <Tabs.Screen name="persetujuan" options={{ title: 'Persetujuan', tabBarIcon: ({ color }) => <Ionicons color={typeof color === 'string' ? color : colors.primary} name="checkmark-circle-outline" size={23} /> }} />
    <Tabs.Screen name="pengembalian" options={{ title: 'Pengembalian', tabBarIcon: ({ color }) => <Ionicons color={typeof color === 'string' ? color : colors.primary} name="return-down-back-outline" size={23} /> }} />
    <Tabs.Screen name="barang" options={{ title: 'Barang', tabBarIcon: ({ color }) => <Ionicons color={typeof color === 'string' ? color : colors.primary} name="cube-outline" size={23} /> }} />
    <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <Ionicons color={typeof color === 'string' ? color : colors.primary} name="person-outline" size={23} /> }} />
    <Tabs.Screen name="pinjaman" options={{ tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
  </Tabs>;
}
