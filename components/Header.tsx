import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type HeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showNotification?: boolean;
  onNotificationPress?: () => void;
  avatarLabel?: string;
};

export function Header({ title, subtitle, showBack = false, showNotification = false, onNotificationPress, avatarLabel }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftGroup}>
        {showBack && (
          <Pressable accessibilityLabel="Kembali" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.iconButton}>
            <Ionicons color={colors.text} name="arrow-back" size={21} />
          </Pressable>
        )}
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.actions}>
        {showNotification && (
          <Pressable accessibilityLabel="Notifikasi" onPress={onNotificationPress} style={styles.iconButton}>
            <Ionicons color={colors.text} name="notifications-outline" size={21} />
            <View style={styles.notificationDot} />
          </Pressable>
        )}
        {avatarLabel && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarLabel.slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.pastel.peach,
    borderRadius: radius.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  avatarText: {
    ...typography.label,
    color: colors.accentDark,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  copy: {
    flexShrink: 1,
    gap: 2,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.pill,
    height: 40,
    justifyContent: 'center',
    position: 'relative',
    width: 40,
  },
  leftGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    flex: 1,
  },
  notificationDot: {
    backgroundColor: colors.accent,
    borderColor: colors.background,
    borderRadius: 99,
    borderWidth: 2,
    height: 9,
    position: 'absolute',
    right: 8,
    top: 7,
    width: 9,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  title: {
    ...typography.headlineSmall,
    color: colors.text,
  },
});
