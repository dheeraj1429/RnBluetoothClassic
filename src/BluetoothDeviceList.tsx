import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export interface BluetoothDevice {
  id: string;
  name: string;
}

interface Props {
  devices: BluetoothDevice[];
  loading: boolean;
  onDevicePress?: (device: BluetoothDevice) => void;
}

const BluetoothDeviceList: React.FC<Props> = ({
  devices,
  loading,
  onDevicePress,
}) => {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Scanning devices...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={devices}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.item}
          onPress={() => onDevicePress?.(item)}
        >
          <Text style={styles.itemText}>{item.name || 'Unknown Device'}</Text>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.emptyText}>No devices found</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  item: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemText: {
    fontSize: 16,
    color: '#333',
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
  },
});

export default BluetoothDeviceList;
