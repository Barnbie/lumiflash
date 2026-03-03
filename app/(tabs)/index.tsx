import { InterstitialAd, AdEventType, BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useRouter, useFocusEffect } from 'expo-router';
import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ImageBackground, StatusBar, Share, PanResponder, Animated, Linking, Platform, Vibration } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { Accelerometer } from 'expo-sensors';
import * as QuickActions from 'expo-quick-actions';
import * as SplashScreen from 'expo-splash-screen';

export default function HomeScreen() {
  console.log('HomeScreen rendered');

  const isFlashlightOnRef = useRef(false);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [brightness, setBrightness] = useState(100); // 0-100
  const [isSosActive, setIsSosActive] = useState(false);
  const [sosSpeed, setSosSpeed] = useState(4); // 0-100 (0=slow, 100=fast)
  const router = useRouter();
  const [vibrationEnabled, setVibrationEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [gesturesEnabled, setGesturesEnabled] = useState(false);
  const [gestureSensitivity, setGestureSensitivity] = useState(50);
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);

  // Load vibration setting from storage
useFocusEffect(
  useCallback(() => {
    loadVibrationSetting();
    loadSoundSettings();
    checkAutoTurnOn();
    loadGestureSettings();
  }, [])
);

const loadVibrationSetting = async () => {
  try {
    const savedVibration = await AsyncStorage.getItem('vibrationEnabled');
    if (savedVibration !== null) {
      setVibrationEnabled(savedVibration === 'true');
    }
  } catch (error) {
    console.error('Error loading vibration setting:', error);
  }
};

const loadSoundSettings = async () => {
  try {
    const savedSound = await AsyncStorage.getItem('soundEnabled');
    
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }
  } catch (error) {
    console.error('Error loading sound settings:', error);
  }
};

const checkAutoTurnOn = async () => {
  try {
    const savedTurnOnAuto = await AsyncStorage.getItem('turnOnAutomatically');
    if (savedTurnOnAuto === 'true' && permission?.granted) {
      setIsFlashlightOn(true);
      isFlashlightOnRef.current = true; // If you're using the ref
    }
  } catch (error) {
    console.error('Error checking auto turn on:', error);
  }
};

const loadGestureSettings = async () => {
  try {
    const savedGestures = await AsyncStorage.getItem('gesturesEnabled');
    const savedSensitivity = await AsyncStorage.getItem('gestureSensitivity');
    
    if (savedGestures !== null) {
      setGesturesEnabled(savedGestures === 'true');
    }
    if (savedSensitivity !== null) {
      setGestureSensitivity(parseInt(savedSensitivity));
    }
  } catch (error) {
    console.error('Error loading gesture settings:', error);
  }
};

const playToggleSound = async () => {
  if (!soundEnabled) return;
  
  try {
    // Unload previous sound if exists
    if (sound) {
      await sound.unloadAsync();
    }
    
    // Load and play sound1
    const { sound: newSound } = await Audio.Sound.createAsync(
      require('@/assets/sounds/sound1.mp3')
    );
    setSound(newSound);
    await newSound.playAsync();
  } catch (error) {
    console.error('Error playing sound:', error);
  }
};

  // SOS blinking effect
useEffect(() => {
  if (!isSosActive) return;

  const speeds = [1000, 750, 500, 300, 150]; // milliseconds between blinks (slowest to fastest)
  const blinkInterval = speeds[sosSpeed];
  
  let isOn = true;
const interval = setInterval(() => {
  isOn = !isOn;
  isFlashlightOnRef.current = isOn;
  setIsFlashlightOn(isOn);
}, blinkInterval);

   return () => clearInterval(interval);
}, [isSosActive, sosSpeed]);

  // Cleanup sound on unmount
useEffect(() => {
  return sound
    ? () => {
        sound.unloadAsync();
      }
    : undefined;
}, [sound]);

console.log('About to set up shake detection, gesturesEnabled:', gesturesEnabled);

// Shake detection
useEffect(() => {
  if (!gesturesEnabled) {
    console.log('Gestures disabled');
    return;
  }

  console.log('Gestures enabled! Sensitivity:', gestureSensitivity);

  let subscription: any;
  let lastShake = 0;
  
  const startShakeDetection = async () => {
    try {
      // Request permission (for Android)
      const { status } = await Accelerometer.requestPermissionsAsync();
      console.log('Accelerometer permission:', status);
      
      if (status !== 'granted') {
        console.log('Accelerometer permission denied');
        return;
      }
      
      const threshold = 1.5 + (gestureSensitivity / 100) * 1.5;
      console.log('Shake threshold:', threshold);
      
      Accelerometer.setUpdateInterval(100);
      
      subscription = Accelerometer.addListener(({ x, y, z }) => {
        const acceleration = Math.sqrt(x * x + y * y + z * z);
        
        // Log every 10th reading
        if (Math.random() < 0.1) {
          console.log('Acceleration:', acceleration.toFixed(2));
        }
        
        const now = Date.now();
        
        if (acceleration > threshold && now - lastShake > 1000) {
          console.log('SHAKE DETECTED! Acceleration:', acceleration);
          lastShake = now;
          toggleFlashlight();
        }
      });
      
      console.log('Shake detection started successfully');
    } catch (error) {
      console.error('Error starting shake detection:', error);
    }
  };
  
  startShakeDetection();

  return () => {
    console.log('Cleaning up shake detection');
    if (subscription) {
      subscription.remove();
    }
  };
}, [gesturesEnabled, gestureSensitivity]);

 


  const toggleFlashlight = async () => {
  console.log('✅ toggleFlashlight called!');
  console.log('Current flashlight state:', isFlashlightOnRef.current);
  console.log('Permission object:', permission);
  console.log('Permission granted?', permission?.granted);
  console.log('isFlashlightOn:', isFlashlightOn);
  console.log('isSosActive:', isSosActive);
  
  if (!permission) {
    console.log('❌ No permission object - returning');
    return;
  }

  if (!permission.granted) {
    console.log('❌ Permission not granted - requesting...');
    await requestPermission();
    return;
  }

  console.log('✅ Permission granted! Continuing...');

  // If SOS is active, turn it off
  if (isSosActive) {
  console.log('SOS was active, turning it off');
  setIsSosActive(false);
  isFlashlightOnRef.current = false; // Add this line
  setIsFlashlightOn(false); // Add this line
  if (vibrationEnabled) {
    Vibration.vibrate(100);
  }
  playToggleSound();
  return;
}

  
  console.log('🔦 Toggling flashlight from', isFlashlightOn, 'to', !isFlashlightOn);
  const newState = !isFlashlightOnRef.current;
isFlashlightOnRef.current = newState;
setIsFlashlightOn(newState);
  
  if (vibrationEnabled) {
    console.log('Vibrating...');
    Vibration.vibrate(100);
  }
  playToggleSound();
  };
// Request camera permission on mount
useEffect(() => {
  const setupCamera = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      console.log('iOS Permission result:', result);
    }
  };
  setupCamera();
}, []);

  const toggleMenu = () => {
  setIsMenuOpen(!isMenuOpen);
  };

 // Create interstitial ad instance at the top level
const interstitial = InterstitialAd.createForAdRequest('ca-app-pub-3202559738007149/4730303603', {
  requestNonPersonalizedAdsOnly: false,
});

// Inside your component, add this useEffect to load the ad
useEffect(() => {
  const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
    console.log('Interstitial ad loaded');
  });

  // Start loading the ad immediately
  interstitial.load();

  return unsubscribe;
}, []);

// Update your showInterstitialAd function
const showInterstitialAd = async () => {
  try {
    if (interstitial.loaded) {
      await interstitial.show();
      // Reload ad for next time
      interstitial.load();
    } else {
      console.log('Ad not ready yet, skipping');
    }
  } catch (error) {
    console.log('Error showing ad:', error);
  } finally {
    // Always navigate to settings whether ad shows or not
    router.push('/settings');
  }
};

  const handleMenuOption = async (option: string) => {
  setIsMenuOpen(false);
  
  if (option === 'Share App') {
    try {
      await Share.share({
        message: 'Check out LumiFlash - The best flashlight app! Download it now!',
        title: 'LumiFlash',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  } else if (option === 'Rate App') {
  setShowRatingDialog(true);  // Show the popup instead of opening store directly
  } else if (option === 'Settings') {
  // Show ad before opening settings
  showInterstitialAd();
  } else {
   console.log(`Selected: ${option}`);
    }
  };

  // Brightness slider pan responder
  const brightnessPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt: any, gestureState) => {
        const sliderHeight = 150;
        const newBrightness = Math.max(0, Math.min(100, 100 - (gestureState.moveY - gestureState.y0) / sliderHeight * 100));
        setBrightness(Math.round(newBrightness));
      },
    })
  ).current;

  // SOS bar tap handler
  const handleSosBarPress = (barIndex: number) => {
    setSosSpeed(barIndex);
  };

  // Set up quick actions (shortcuts)
useEffect(() => {
  QuickActions.setItems([
    {
      title: 'Turn On Flashlight',
      icon: 'flashlight', // Android only
      id: 'flashlight-on',
      params: { action: 'turnOnFlashlight' }
    }
  ]);
}, []);

// Handle quick action activation
useEffect(() => {
  // Check if there was an initial action when app opened
  const initialAction = QuickActions.initial;
  if (initialAction && initialAction.id === 'flashlight-on') {
    setIsFlashlightOn(true);
  }

  // Listen for quick actions while app is running
  const subscription = QuickActions.addListener((action: any) => {
    if (action && action.id === 'flashlight-on') {
      setIsFlashlightOn(true);
    }
  });

  return () => {
    subscription?.remove();
  };
}, []);

// Hide splash screen when app is ready
useEffect(() => {
  SplashScreen.hideAsync();
}, []);

  return (
    <ImageBackground
      source={
        isFlashlightOn 
          ? require('@/assets/images/background-6.png')
          : require('@/assets/images/background-5.png')
      }
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" />
      
      {/* Hidden camera for flashlight control */}
      {permission?.granted && (
        <CameraView
          style={styles.hiddenCamera}
          facing="back"
          enableTorch={isFlashlightOn}
        />
      )}
      
      <TouchableOpacity 
  style={styles.menuButton}
  onPress={toggleMenu}
  >
  <Text style={styles.menuDots}>⋮</Text>
</TouchableOpacity>

{/* Menu Dropdown */}
{isMenuOpen && (
  <View style={styles.menuDropdown}>
    <TouchableOpacity 
      style={styles.menuItem}
      onPress={() => handleMenuOption('Settings')}
    >
      <Text style={styles.menuItemText}>Settings</Text>
    </TouchableOpacity>

    <View style={styles.menuDivider} />

    <TouchableOpacity 
      style={styles.menuItem}
      onPress={() => handleMenuOption('Rate App')}
    >
      <Text style={styles.menuItemText}>Rate App</Text>
    </TouchableOpacity>

    <View style={styles.menuDivider} />

    <TouchableOpacity 
      style={styles.menuItem}
      onPress={() => handleMenuOption('Share App')}
    >
      <Text style={styles.menuItemText}>Share App</Text>
    </TouchableOpacity>

    
  </View>
)}
{/* Overlay to close menu when tapping outside */}
{isMenuOpen && (
  <TouchableOpacity 
    style={styles.menuOverlay}
    activeOpacity={1}
    onPress={() => setIsMenuOpen(false)}
  />
)}

{/* Rating Dialog */}
{showRatingDialog && (
  <>
    {/* Dark overlay background */}
    <TouchableOpacity 
      style={styles.dialogOverlay}
      activeOpacity={1}
      onPress={() => setShowRatingDialog(false)}
    />
    
    {/* Rating Dialog Box */}
    <View style={styles.ratingDialog}>
      {/* Blue header with stars */}
      <View style={styles.ratingHeader}>
        <Text style={styles.starRow}>⭐ ⭐ ⭐ ⭐ ⭐</Text>
      </View>
      
      {/* White content area */}
      <View style={styles.ratingContent}>
        <Text style={styles.ratingTitle}>Love This App?</Text>
        <Text style={styles.ratingMessage}>
          Rate me 5 stars to help make the flashlight even more awesome. Thanks!
        </Text>
        
        {/* Buttons */}
        <View style={styles.ratingButtons}>
          <TouchableOpacity 
            style={styles.noThanksButton}
            onPress={() => setShowRatingDialog(false)}
          >
            <Text style={styles.noThanksText}>No Thanks</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.fiveStarsButton}
            onPress={() => {
              setShowRatingDialog(false);
              // We'll add the app store link here next!
              alert('Opening app store... (will add real link next!)');
            }}
          >
            <Text style={styles.fiveStarsText}>5 Stars</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </>
)}

{/* LEFT SIDE - Brightness Control */}
      <View style={styles.leftControls}>
        {/* Brightness Slider */}
        <View style={styles.brightnessSliderContainer} {...brightnessPan.panHandlers}>
          <View style={styles.brightnessSliderTrack}>
            <View 
              style={[
                styles.brightnessSliderFill, 
                { height: `${brightness}%` }
              ]} 
            >

              <Image 
        source={require('@/assets/images/brightness-active-overlay.png')}
        style={styles.barOverlayImage}
      />
            </View>
          </View>
        </View>
        
        {/* Brightness Icon */}
<TouchableOpacity 
  style={styles.controlIconButton}
  onPress={() => {
    if (isSosActive) {
      setIsSosActive(false);
    }
    if (!isFlashlightOn) {
      toggleFlashlight();
    }
  }}
>
  <Image 
    source={
      (isFlashlightOn && !isSosActive)
        ? require('@/assets/images/brightness-icon-active.png')
        : require('@/assets/images/brightness-icon.png')
    }
    style={styles.iconImage}
  />
</TouchableOpacity>
      </View>

      {/* RIGHT SIDE - SOS Control */}
      <View style={styles.rightControls}>
        {/* SOS Speed Bars */}
        <View style={styles.sosBarsContainer}>
          {[4, 3, 2, 1, 0].map((barIndex) => (
            <TouchableOpacity
              key={barIndex}
              style={[
                styles.sosBar,
                barIndex <= sosSpeed && styles.sosBarActive
              ]}
              onPress={() => handleSosBarPress(barIndex)}
            >

              {barIndex <= sosSpeed && (
        <Image 
          source={require('@/assets/images/sos-active-overlay.png')}
          style={styles.barOverlayImage}
        />
      )}
    </TouchableOpacity>
          ))}
        </View>
        
        {/* SOS Icon */}
       <TouchableOpacity 
  style={styles.controlIconButton}
  onPress={() => {
    if (!isSosActive) {
      // Turning SOS on - turn off regular flashlight first
      if (isFlashlightOn) {
        toggleFlashlight();
      }
      setIsSosActive(true);
    } else {
      // Turning SOS off
      setIsSosActive(false);
    }
  }}
>
          <Image 
            source={
              isSosActive
                ? require('@/assets/images/sos-icon-active.png')
                : require('@/assets/images/sos-icon.png')
            }
            style={styles.iconImage}
          />
        </TouchableOpacity>
      </View> 

  
      <TouchableOpacity 
        style={styles.powerButton}
        onPress={toggleFlashlight}
        activeOpacity={0.7}
      >
        <Image 
          source={
            (isFlashlightOn || isSosActive)
              ? require('@/assets/images/clicked-buttons.png')
              : require('@/assets/images/unclicked-button.png')
          }
          style={styles.powerImage}
        />
      </TouchableOpacity>

      <Text style={styles.statusText}>
        {(isFlashlightOn || isSosActive) ? 'Flashlight ON' : 'Tap to turn on'}
      </Text>

      {/* Banner Ad at bottom */}
      <View style={styles.bannerAdContainer}>
        <BannerAd
          unitId="ca-app-pub-3202559738007149/5673696090"
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{
            requestNonPersonalizedAdsOnly: false,
          }}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hiddenCamera: {
    width: 10,
    height: 10,
    position: 'absolute',
    opacity: 0,
    top: -100, // Move it off screen
  },
  menuButton: {
    position: 'absolute',
    top: 80,
    right: 10,
    zIndex: 100,
    padding: 10,
  },
  menuDots: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    
  },
  menuDropdown: {
    position: 'absolute',
    top: 130,
    right: 20,
    backgroundColor: '#E0E6FF',
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 101,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#d6d6d6ff',
    marginHorizontal: 12,
  },
  powerButton: {
    marginTop: 350,
  },
  powerImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
  },
  statusText: {
    color: 'white',
    fontSize: 18,
    marginTop: 20,
  },
  dialogOverlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  zIndex: 200,
},
ratingDialog: {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: [{ translateX: -150 }, { translateY: -120 }],
  width: 300,
  backgroundColor: '#E0E6FF',
  borderRadius: 16,
  overflow: 'hidden',
  zIndex: 201,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.4,
  shadowRadius: 16,
  elevation: 12,
},
ratingHeader: {
  backgroundColor: '#5F7DFF',
  paddingVertical: 20,
  alignItems: 'center',
},
starRow: {
  fontSize: 32,
  letterSpacing: 8,
},
ratingContent: {
  padding: 24,
  alignItems: 'center',
},
ratingTitle: {
  fontSize: 22,
  fontWeight: 'bold',
  color: '#333',
  marginBottom: 12,
},
ratingMessage: {
  fontSize: 15,
  color: '#666',
  textAlign: 'center',
  lineHeight: 22,
  marginBottom: 24,
},
ratingButtons: {
  flexDirection: 'row',
  gap: 12,
  width: '100%',
},
noThanksButton: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 50,
  borderWidth: 1,
  borderColor: '#c9c9caff',
  backgroundColor: '#E0E6FF',
},
noThanksText: {
  textAlign: 'center',
  color: '#5F7DFF',
  fontSize: 15,
  fontWeight: '600',
},
fiveStarsButton: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 50,
  backgroundColor: '#ffffff',
},
fiveStarsText: {
  textAlign: 'center',
  color: '#5F7DFF',
  fontSize: 15,
  fontWeight: '600',
},
leftControls: {
    position: 'absolute',
    left: 40,
    top: '45%',
    transform: [{ translateY: 0 }],
    alignItems: 'center',
  },
  rightControls: {
    position: 'absolute',
    right: 40,
    top: '45%',
    transform: [{ translateY: 0 }],
    alignItems: 'center',
  },
  brightnessSliderContainer: {
    height: 150,
    width: 40,
    marginBottom: 15,
  },
  brightnessSliderTrack: {
    width: 15,
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 10,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  brightnessSliderFill: {
  position: 'absolute',
  bottom: 0,
  width: '100%',
  backgroundColor: '#0024CA',
  borderRadius: 50,
},
  sosBarsContainer: {
    height: 150,
    justifyContent: 'space-between',
    marginBottom: 15,
    gap: 5,
  },
  sosBar: {
    width: 15,
    height: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 10,
  },
  sosBarActive: {
  backgroundColor: '#0024CA',
},
  controlIconButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
  },
  iconImage: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
  },
  barOverlayImage: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  borderRadius: 50,
  resizeMode: 'stretch',
  },
  bannerAdContainer: {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  alignItems: 'center',
  backgroundColor: 'transparent',
  },
});