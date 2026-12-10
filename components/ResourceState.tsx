import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { ui } from '../constants/styles';
import { Button } from './Button';

export function ResourceState({ loading, error, onRetry }: { loading: boolean; error: string | null; onRetry?: () => void }) {
  if (loading) return <View style={ui.loading}><ActivityIndicator color={colors.primary} /><Text style={ui.muted}>Memuat data...</Text></View>;
  if (error) return <View accessibilityRole="alert" style={ui.errorBox}><Text style={ui.error}>{error}</Text>{onRetry && <Button label="Coba lagi" onPress={onRetry} variant="secondary" />}</View>;
  return null;
}
