import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../constants/theme';

type DatePickerProps = {
  label?: string;
  value?: Date;
  onChange?: (date: Date) => void;
  placeholder?: string;
  minimumDate?: Date;
};

const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const dayNames = ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'];

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

function isSameDate(first: Date, second: Date) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
}

export function DatePicker({ label, value, onChange, placeholder = 'Pilih tanggal', minimumDate }: DatePickerProps) {
  const [visible, setVisible] = useState(false);
  const [month, setMonth] = useState(value ?? new Date());
  const days = useMemo(() => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
    const totalDays = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(firstDay).fill(null), ...Array.from({ length: totalDays }, (_, index) => index + 1)];
  }, [month]);

  const selectDate = (day: number) => {
    const selected = new Date(month.getFullYear(), month.getMonth(), day);
    if (minimumDate && selected < new Date(minimumDate.getFullYear(), minimumDate.getMonth(), minimumDate.getDate())) return;
    onChange?.(selected);
    setVisible(false);
  };

  return (
    <View style={styles.field}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel={`${label ?? 'Tanggal'}: ${value ? formatDate(value) : placeholder}`} onPress={() => { setMonth(value ?? minimumDate ?? new Date()); setVisible(true); }} style={styles.trigger}>
        <Ionicons color={colors.muted} name="calendar-outline" size={19} />
        <Text style={[styles.value, !value && styles.placeholder]}>{value ? formatDate(value) : placeholder}</Text>
        <Ionicons color={colors.muted} name="chevron-down" size={17} />
      </Pressable>
      <Modal animationType="fade" onRequestClose={() => setVisible(false)} transparent visible={visible}>
        <Pressable onPress={() => setVisible(false)} style={styles.overlay}>
          <Pressable onPress={(event) => event.stopPropagation()} style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pilih tanggal</Text>
              <Pressable accessibilityLabel="Tutup pemilih tanggal" onPress={() => setVisible(false)}>
                <Ionicons color={colors.muted} name="close" size={22} />
              </Pressable>
            </View>
            <View style={styles.monthHeader}>
              <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <Ionicons color={colors.primary} name="chevron-back" size={20} />
              </Pressable>
              <Text style={styles.monthLabel}>{`${monthNames[month.getMonth()]} ${month.getFullYear()}`}</Text>
              <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <Ionicons color={colors.primary} name="chevron-forward" size={20} />
              </Pressable>
            </View>
            <View style={styles.weekRow}>
              {dayNames.map((day) => <Text key={day} style={styles.weekDay}>{day}</Text>)}
            </View>
            <View style={styles.daysGrid}>
              {days.map((day, index) => {
                if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;
                const date = new Date(month.getFullYear(), month.getMonth(), day);
                const selected = value ? isSameDate(date, value) : false;
                const unavailable = minimumDate && date < new Date(minimumDate.getFullYear(), minimumDate.getMonth(), minimumDate.getDate());
                return (
                  <Pressable disabled={unavailable} key={day} onPress={() => selectDate(day)} style={[styles.dayCell, selected && styles.selectedDay]}>
                    <Text style={[styles.dayText, selected && styles.selectedDayText, unavailable && styles.unavailableDay]}>{day}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  dayCell: {
    alignItems: 'center',
    borderRadius: radius.pill,
    height: 40,
    justifyContent: 'center',
    width: '14.28%',
  },
  dayText: {
    ...typography.body,
    color: colors.text,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.xs,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    ...typography.labelSmall,
    color: colors.text,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    maxWidth: 380,
    padding: spacing.lg,
    width: '100%',
    ...shadows.card,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    ...typography.headlineSmall,
    color: colors.text,
  },
  monthHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  monthLabel: {
    ...typography.label,
    color: colors.primary,
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(15, 46, 33, 0.38)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  placeholder: {
    color: colors.muted,
  },
  selectedDay: {
    backgroundColor: colors.primary,
  },
  selectedDayText: {
    color: colors.white,
    fontFamily: typography.label.fontFamily,
  },
  trigger: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.outline,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  unavailableDay: {
    color: colors.outline,
  },
  value: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  weekDay: {
    ...typography.labelSmall,
    color: colors.muted,
    textAlign: 'center',
    width: '14.28%',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
});
