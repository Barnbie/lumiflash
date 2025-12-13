import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Vibration } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const router = useRouter();
  
  // Settings states
  const [enableGestures, setEnableGestures] = useState(false);
  const [gestureSensitivity, setGestureSensitivity] = useState(50);
  const [turnOnAutomatically, setTurnOnAutomatically] = useState(false);
  const [vibration, setVibration] = useState(false);
  const [sounds, setSounds] = useState(false);

  // Load settings from storage
useEffect(() => {
  loadSettings();
}, []);

const loadSettings = async () => {
  try {
    const savedVibration = await AsyncStorage.getItem('vibrationEnabled');
    const savedSound = await AsyncStorage.getItem('soundEnabled');
    const savedTurnOnAuto = await AsyncStorage.getItem('turnOnAutomatically');
    const savedGestures = await AsyncStorage.getItem('gesturesEnabled');
    const savedSensitivity = await AsyncStorage.getItem('gestureSensitivity');
    
    if (savedVibration !== null) {
      setVibration(savedVibration === 'true');
    }
    if (savedSound !== null) {
      setSounds(savedSound === 'true');
    }
    if (savedTurnOnAuto !== null) {
      setTurnOnAutomatically(savedTurnOnAuto === 'true');
    }
    if (savedGestures !== null) {
      setEnableGestures(savedGestures === 'true');
    }
    if (savedSensitivity !== null) {
      setGestureSensitivity(parseInt(savedSensitivity));
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
};

const saveVibrationSetting = async (value: boolean) => {
  try {
    await AsyncStorage.setItem('vibrationEnabled', value.toString());
    setVibration(value);
    console.log('Vibration saved:', value); // DEBUG
  } catch (error) {
    console.error('Error saving vibration setting:', error);
  }
};

const saveSoundSetting = async (value: boolean) => {
  try {
    await AsyncStorage.setItem('soundEnabled', value.toString());
    setSounds(value);
    console.log('Sound saved:', value);
  } catch (error) {
    console.error('Error saving sound setting:', error);
  }
};

const saveTurnOnAutomatically = async (value: boolean) => {
  try {
    await AsyncStorage.setItem('turnOnAutomatically', value.toString());
    setTurnOnAutomatically(value);
    console.log('Turn on automatically saved:', value);
  } catch (error) {
    console.error('Error saving turn on automatically setting:', error);
  }
};

const saveGesturesSetting = async (value: boolean) => {
  try {
    await AsyncStorage.setItem('gesturesEnabled', value.toString());
    setEnableGestures(value);
    console.log('Gestures enabled saved:', value);
  } catch (error) {
    console.error('Error saving gestures setting:', error);
  }
};

const saveGestureSensitivity = async (value: number) => {
  try {
    await AsyncStorage.setItem('gestureSensitivity', value.toString());
    setGestureSensitivity(value);
  } catch (error) {
    console.error('Error saving gesture sensitivity:', error);
  }
};

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>


      {/* Settings content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Enable Gestures */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextContainer}>
            <Text style={styles.settingTitle}>Enable gestures</Text>
            <Text style={styles.settingDescription}>
              Shake the phone sideways twice to turn on/off flashlight
            </Text>
          </View>
          <Switch
            value={enableGestures}
            onValueChange={saveGesturesSetting}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={enableGestures ? '#0024CA' : '#f3f4f6'}
            ios_backgroundColor="#d1d5db"
          />
        </View>

        <View style={styles.divider} />

        {/* Gesture Sensitivity Slider */}
        <View style={styles.settingRowColumn}>
  <View style={styles.settingTextContainer}>
    <Text style={styles.settingTitle}>Gesture sensitivity</Text>
    <Text style={styles.settingDescription}>
      Higher sensitivity = easier shake detection
    </Text>
  </View>
          
          {/* Slider */}
          <View 
            style={styles.sliderContainer}
            onStartShouldSetResponder={() => true}
            onResponderMove={(event) => {
              const { locationX } = event.nativeEvent;
              const sliderWidth = 300; // Approximate slider width
              const newValue = Math.max(0, Math.min(100, (locationX / sliderWidth) * 100));
              saveGestureSensitivity(Math.round(newValue));
           }}
         >
         <View style={styles.sliderTrack}>
         <View 
            style={[styles.sliderFill, { width: `${gestureSensitivity}%` }]} 
         />
       </View>
       <View 
           style={[
             styles.sliderThumb, 
             { left: `${gestureSensitivity}%`, marginLeft: -10 }
           ]} 
            />
       </View>
     </View>

        <View style={styles.divider} />

        {/* Turn on automatically */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextContainer}>
            <Text style={styles.settingTitle}>Turn on automatically</Text>
            <Text style={styles.settingDescription}>
              Turn on the light when the app starts
            </Text>
          </View>
          <Switch
            value={turnOnAutomatically}
            onValueChange={saveTurnOnAutomatically}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={turnOnAutomatically ? '#0024CA' : '#f3f4f6'}
            ios_backgroundColor="#d1d5db"
          />
        </View>

        <View style={styles.divider} />

        {/* Vibration */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextContainer}>
            <Text style={styles.settingTitle}>Vibration</Text>
            <Text style={styles.settingDescription}>
              Vibrates when (on/off)
            </Text>
          </View>
          <Switch
            value={vibration}
            onValueChange={saveVibrationSetting}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={vibration ? '#0024CA' : '#f3f4f6'}
            ios_backgroundColor="#d1d5db"
          />
        </View>

        <View style={styles.divider} />

        {/* Sounds */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextContainer}>
            <Text style={styles.settingTitle}>Sounds</Text>
            <Text style={styles.settingDescription}>
              Sound effects (on/off)
            </Text>
          </View>
          <Switch
            value={sounds}
            onValueChange={saveSoundSetting}
            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
            thumbColor={sounds ? '#0024CA' : '#f3f4f6'}
            ios_backgroundColor="#d1d5db"
          />
        </View>

        {/* Extra space at bottom */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0E6FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#E0E6FF',
  },
  backButton: {
    padding: 8,
  },
  backArrow: {
    fontSize: 28,
    color: '#333',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 20,
  },
  content: {
    flex: 1,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#E0E6FF',
  },
  settingRowColumn: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#E0E6FF',
  },
  settingTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#d1d5db',
    marginLeft: 20,
  },
  sliderContainer: {
    marginTop: 16,
    height: 30,
    position: 'relative',
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
    marginTop: 13,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#0024CA',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    top: 6,
    width: 20,
    height: 20,
    backgroundColor: '#0024CA',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
});