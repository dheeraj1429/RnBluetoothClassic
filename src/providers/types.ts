import { BluetoothDevice } from 'react-native-bluetooth-classic';

export interface BluetoothContextType {
  devices: BluetoothDevice[];
  isScanning: boolean;
  error: Error | null;
  isBluetoothEnabled: boolean;
  attemptingToConnect: boolean;
  connectedDevice: BluetoothDevice | null;
  receivedData: string;
  connectToDevice: (address: string) => Promise<void>;
}
