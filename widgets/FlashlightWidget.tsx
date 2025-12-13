import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function FlashlightWidget() {
  return (
    <View style={styles.container}>
      <View style={styles.button}>
        <Text style={styles.icon}>💡</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 32,
  },
});