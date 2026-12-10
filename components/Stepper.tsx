import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type StepperProps = {
  steps: string[];
  activeStep: number;
};

export function Stepper({ steps, activeStep }: StepperProps) {
  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const completed = index < activeStep;
        const active = index === activeStep;

        return (
          <View key={step} style={styles.stepWrapper}>
            <View style={styles.stepRow}>
              <View style={[styles.number, (active || completed) && styles.activeNumber]}>
                <Text style={[styles.numberText, (active || completed) && styles.activeNumberText]}>
                  {completed ? '✓' : index + 1}
                </Text>
              </View>
              <Text style={[styles.label, active && styles.activeLabel]}>{step}</Text>
            </View>
            {index < steps.length - 1 && <View style={[styles.line, completed && styles.activeLine]} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  activeLabel: {
    color: colors.primary,
  },
  activeLine: {
    backgroundColor: colors.primary,
  },
  activeNumber: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  activeNumberText: {
    color: colors.white,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  label: {
    ...typography.labelSmall,
    color: colors.muted,
  },
  line: {
    backgroundColor: colors.outline,
    flex: 1,
    height: 2,
    marginHorizontal: spacing.sm,
    marginTop: 14,
  },
  number: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  numberText: {
    ...typography.labelSmall,
    color: colors.muted,
  },
  stepRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  stepWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
  },
});
