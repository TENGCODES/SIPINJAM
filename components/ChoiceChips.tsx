import { Pressable, Text, View } from 'react-native';
import { ui } from '../constants/styles';

export function ChoiceChips({ options, value, onChange }: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return <View style={ui.row}>{options.map((option) => <Pressable accessibilityRole="button" accessibilityState={{ selected: option.value === value }} key={option.value} onPress={() => onChange(option.value)} style={[ui.chip, option.value === value && ui.activeChip]}><Text style={[ui.chipText, option.value === value && ui.activeChipText]}>{option.label}</Text></Pressable>)}</View>;
}
