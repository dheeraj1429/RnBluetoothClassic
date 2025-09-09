import { Button, StyleSheet, View } from 'react-native';
import BluetoothDeviceList from './BluetoothDeviceList';
import { useBluetooth } from './providers/BluetoothProvider';
import RNBluetoothClassic from 'react-native-bluetooth-classic';

export const BluetoothDeviceScreen = () => {
  const { devices, isScanning, connectToDevice, error, receivedData } =
    useBluetooth();

  console.log('devices', devices, 'error', error, 'receivedData', receivedData);

  const acceptHandler = async () => {
    RNBluetoothClassic.accept({})
      .then(res => console.log('res', res))
      .catch(e => console.error('ERROR: ', e));
  };

  return (
    <View style={styles.container}>
      <Button title="Accept" onPress={acceptHandler} />
      <BluetoothDeviceList
        devices={devices}
        loading={isScanning}
        onDevicePress={device => connectToDevice(device.id)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 40,
  },
});
