import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

type ModalBottomSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  maxWidth?: number;
}>;

export function ModalBottomSheet({ visible, onClose, maxWidth = 520, children }: ModalBottomSheetProps) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, { maxWidth }]}>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.outline,
    borderRadius: radius.pill,
    height: 5,
    marginBottom: spacing.lg,
    width: 42,
  },
  overlay: {
    backgroundColor: 'rgba(15, 46, 33, 0.38)',
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
  },
  sheet: {
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    padding: spacing.lg,
    width: '100%',
  },
});
