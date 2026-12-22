import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { APP_TITLE, PACKAGE_NAME } from './src/app-info';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>{PACKAGE_NAME}</Text>
      <Text style={styles.title}>{APP_TITLE}</Text>
      <Text style={styles.body}>
        React Native with Expo and TypeScript is initialized and ready.
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: '#f8fafc',
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#2563eb',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    color: '#0f172a',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: '#475569',
  },
});
