import { createContext, useContext, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import RNBluetoothClassic, {
  BluetoothDevice,
  BluetoothEventSubscription,
} from 'react-native-bluetooth-classic';
import { BluetoothContextType } from './types';

const BluetoothContext = createContext<BluetoothContextType>({
  devices: [],
  isScanning: false,
  isBluetoothEnabled: false,
  attemptingToConnect: false,
  connectedDevice: null,
  error: null,
  receivedData: '',
  connectToDevice: async () => {},
});

export const BluetoothProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [error, setError] = useState<Error | null>(null);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [attemptingToConnect, setAttemptingToConnect] = useState(false);
  const [connectedDevice, setConnectedDevice] =
    useState<BluetoothDevice | null>(null);
  const [receivedData, setReceivedData] = useState<string>('');
  const [_, setSubscription] = useState<BluetoothEventSubscription | null>(
    null,
  );

  /**
   * Request necessary Bluetooth permissions on Android
   */
  const requestBluetoothPermissions = async () => {
    if (Platform.OS !== 'android') return;

    const reqPerms = [
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
    ];

    const grantedPermissions = await PermissionsAndroid.requestMultiple(
      reqPerms,
    );
    const deniedPermissions = reqPerms.filter(
      perm => grantedPermissions[perm] !== PermissionsAndroid.RESULTS.GRANTED,
    );

    if (deniedPermissions.length > 0) {
      setError(new Error('Some Bluetooth permissions were denied'));
    }
    setHasPermissions(deniedPermissions.length === 0);
  };

  const scanForDevices = async () => {
    if (Platform.OS === 'android' && !hasPermissions) {
      await requestBluetoothPermissions();
      if (!hasPermissions) return;
    }

    const available = await RNBluetoothClassic.isBluetoothAvailable();

    if (!available) {
      setError(new Error('Bluetooth is not available'));
      return;
    }

    const enabled = await RNBluetoothClassic.isBluetoothEnabled();
    setIsBluetoothEnabled(enabled);
    if (!enabled) {
      RNBluetoothClassic.openBluetoothSettings();
      setError(new Error('Bluetooth is not enabled'));
      return;
    }

    setIsScanning(true);
    try {
      const foundDevices = await RNBluetoothClassic.startDiscovery();
      if (!foundDevices) {
        setError(new Error('No devices found'));
        return;
      }
      setDevices(prevDevices => {
        const newDevices = foundDevices.filter(
          device => !prevDevices.some(prev => prev.address === device.address),
        );
        return [...prevDevices, ...newDevices];
      });

      const bounded = await RNBluetoothClassic.getBondedDevices();
      console.log({ bounded });

      return foundDevices;
    } catch (e: any) {
      setError(new Error(`Error scanning for devices: ${e.message}`));
    } finally {
      setIsScanning(false);
    }
  };

  const connectToDevice = async (address: string): Promise<any> => {
    setAttemptingToConnect(true);

    const bonded = await RNBluetoothClassic.getBondedDevices();
    const isBonded = bonded.some(d => d.address === address);

    if (!isBonded) {
      console.log('Device not paired. Trying to pair...');
      await RNBluetoothClassic.pairDevice(address);
    }

    try {
      let device;
      try {
        device = await RNBluetoothClassic.connectToDevice(address, {});
      } catch (asciiError) {
        console.warn('ASCII failed, trying binary', asciiError);
        device = await RNBluetoothClassic.connectToDevice(address, {
          charset: 'binary',
          connectionType: 'binary',
        });
      }

      setConnectedDevice(device);

      console.log('device inside the connect to device function', device);

      const sub = device.onDataReceived((data: any) => {
        setReceivedData(data.data);
      });
      setSubscription(sub);
      setError(null);
      return device;
    } catch (e: any) {
      setError(new Error(`Error connecting to device: ${e.message}`));
    } finally {
      setAttemptingToConnect(false);
    }
  };

  useEffect(() => {
    const initializeBluetooth = async () => {
      await requestBluetoothPermissions();
    };

    initializeBluetooth().catch(e =>
      setError(new Error(`Initialization error: ${e.message}`)),
    );
  }, []);

  useEffect(() => {
    if (hasPermissions) {
      const scanDevices = async () => {
        await scanForDevices();
      };

      scanDevices().catch(e =>
        setError(new Error(`scan error error: ${e.message}`)),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPermissions]);

  return (
    <BluetoothContext.Provider
      value={{
        devices,
        isScanning,
        error,
        isBluetoothEnabled,
        attemptingToConnect,
        connectedDevice,
        receivedData,
        connectToDevice,
      }}
    >
      {children}
    </BluetoothContext.Provider>
  );
};

/**
 * Custom hook to use the Bluetooth context
 * @returns {BluetoothContextType} The Bluetooth context
 */
export const useBluetooth = () => {
  return useContext(BluetoothContext);
};
