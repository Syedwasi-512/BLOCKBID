/**
 * @format
 */
import 'node-libs-react-native/globals';
import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';


import {AppRegistry} from 'react-native';
import {name as appName} from './app.json';
import App from './lib/src/Screens/App';

AppRegistry.registerComponent(appName, () => App);
