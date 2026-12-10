import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '../constants/theme';
import { Header } from './Header';

type PageProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  back?: boolean;
  wide?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}>;

export function Page({ title, subtitle, back, wide, children, refreshing = false, onRefresh }: PageProps) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl onRefresh={onRefresh} refreshing={refreshing} tintColor={colors.primary} /> : undefined}
        >
          <View style={[styles.content, { maxWidth: wide ? layout.staffMaxWidth : layout.userMaxWidth }]}>
            <Header showBack={back} subtitle={subtitle} title={title} />
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.background, flex: 1 },
  scroll: { alignItems: 'center', padding: spacing.md, paddingBottom: spacing.xl },
  content: { gap: spacing.lg, width: '100%' },
});
