module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ['./assets/fonts'], // Your custom fonts
  dependencies: {
    'react-native-vector-icons': {
      platforms: {
        ios: null, // Disable auto-linking for iOS if you're doing it manually
      },
    },
  },
};
