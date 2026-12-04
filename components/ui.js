import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { isWeb, WEB_LIMITATIONS } from '../lib/platform';
import { useApp } from '../context/AppContext';

export const colors = {
  primary: '#2F6FB5',
  danger: '#C0392B',
  success: '#1E8449',
  text: '#1A1A1A',
  muted: '#5B6B7B',
  bg: '#F8F9FA',
  card: '#FFFFFF',
  border: '#D6DCE2',
};

export function Screen({ title, children, scroll = true, right = null }) {
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {title ? (
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {right}
        </View>
      ) : null}
      <StatusBanners />
      <Body style={styles.body} contentContainerStyle={scroll ? styles.bodyContent : undefined}>
        {children}
      </Body>
    </SafeAreaView>
  );
}

/** Shown on every screen: web limitations, local-only mode, offline. */
export function StatusBanners() {
  const { offline, localMode, cloudAvailable } = useApp();
  return (
    <>
      {isWeb ? <PlatformNotice compact /> : null}
      {offline ? (
        <Banner icon="cloud-offline" tone="warn" text="Offline: showing saved data. Changes need a connection." />
      ) : null}
      {localMode || !cloudAvailable ? (
        <Banner icon="phone-portrait" tone="info" text="Data is stored on this device only (no account)." />
      ) : null}
    </>
  );
}

export function PlatformNotice({ compact = false }) {
  if (!isWeb) return null;
  if (compact) {
    return (
      <Banner
        icon="information-circle"
        tone="info"
        text="Web demo: reminders, automatic escalation and calls only work in the Android app."
      />
    );
  }
  return (
    <View style={[styles.banner, styles.info]} testID="platform-notice">
      <Text style={styles.bannerTitle}>Not available in the web demo</Text>
      {WEB_LIMITATIONS.map((l) => (
        <Text key={l} style={styles.bannerText}>
          • {l}
        </Text>
      ))}
    </View>
  );
}

export function Banner({ icon, text, tone = 'info' }) {
  return (
    <View style={[styles.banner, tone === 'warn' ? styles.warn : styles.info, styles.row]}>
      <Ionicons name={icon} size={18} color={colors.text} />
      <Text style={[styles.bannerText, { flex: 1 }]}>{text}</Text>
    </View>
  );
}

export function BigButton({ title, onPress, icon, color = colors.primary, testID, disabled = false }) {
  return (
    <TouchableOpacity
      style={[styles.bigButton, { backgroundColor: disabled ? '#9AA5B1' : color }]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      testID={testID}
    >
      {icon ? <Ionicons name={icon} size={24} color="#FFF" /> : null}
      <Text style={styles.bigButtonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function ListRow({ icon, title, subtitle, right, onDelete, deleteLabel }) {
  return (
    <View style={styles.listRow}>
      {icon ? (
        <View style={styles.rowIcon}>
          <Ionicons name={icon} size={26} color={colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
      {onDelete ? (
        <TouchableOpacity onPress={onDelete} accessibilityRole="button" accessibilityLabel={deleteLabel} style={styles.iconButton}>
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Empty({ text }) {
  return <Text style={styles.empty}>{text}</Text>;
}

export function ErrorText({ text }) {
  if (!text) return null;
  return (
    <Text style={styles.error} accessibilityRole="alert">
      {text}
    </Text>
  );
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.card,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
  body: { flex: 1 },
  bodyContent: { padding: 20, paddingBottom: 40 },
  banner: { marginHorizontal: 16, marginTop: 10, padding: 12, borderRadius: 12 },
  info: { backgroundColor: '#E8F0FA' },
  warn: { backgroundColor: '#FDF2D0' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bannerTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4, color: colors.text },
  bannerText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  bigButton: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginTop: 12,
  },
  bigButtonText: { color: '#FFF', fontSize: 19, fontWeight: '700' },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#EEF1F4',
  },
  rowIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E8F0FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  rowSubtitle: { fontSize: 15, color: colors.muted, marginTop: 2 },
  iconButton: { padding: 10 },
  empty: { fontSize: 16, color: colors.muted, textAlign: 'center', marginVertical: 24 },
  error: { color: colors.danger, fontSize: 15, marginTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 20, marginBottom: 10 },
  text: { fontSize: 16, color: colors.text, lineHeight: 24 },
});
