import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BluetoothProvider } from './providers/BluetoothProvider';
import { BluetoothDeviceScreen } from './BluetoothDeviceScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <BluetoothProvider>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <BluetoothDeviceScreen />
      </SafeAreaProvider>
    </BluetoothProvider>
  );
}

export default App;
