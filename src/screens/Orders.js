import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  Image,
} from 'react-native'
import { useAuth } from '../../App'
import { useNavigation } from '@react-navigation/native'

const Orders = () => {
  const { isLoggedIn } = useAuth()
  const navigation = useNavigation()
  const [orders, setOrders] = useState([])

  useEffect(() => {
    if (!isLoggedIn) {
      navigation.replace('Login')
    } else {
      setOrders([
        {
          id: '1',
          title: 'Wireless Headphones',
          date: '2025-08-01',
          price: 1999,
          status: 'Delivered',
          customerName: 'Vijay',
          address: 'House no 304, Gali no 15, Tomar Colony, Delhi, 110084',
          phone: '9319651775',
          estimatedDelivery: '2025-08-05',
          image: 'https://placehold.in/120',
        },
        {
          id: '2',
          title: 'Smartphone Case',
          date: '2025-07-20',
          price: 499,
          status: 'Shipped',
          customerName: 'Anita',
          address: 'Flat 12B, MG Road, Bangalore, 560001',
          phone: '9876543210',
          estimatedDelivery: '2025-07-25',
          image: 'https://placehold.in/120',
        },
        {
          id: '3',
          title: 'Gaming Mouse',
          date: '2025-07-15',
          price: 1499,
          status: 'Processing',
          customerName: 'Rahul',
          address: '22B, Sector 5, Noida, UP, 201301',
          phone: '9123456789',
          estimatedDelivery: '2025-07-22',
          image: 'https://placehold.in/120',
        },
      ])
    }
  }, [isLoggedIn, navigation])

  if (!isLoggedIn) return null

  const handleOrderPress = (order) => {
    navigation.navigate('OrderDetails', { order })
  }

  const renderOrder = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleOrderPress(item)}>
      <Image source={{ uri: item.image }} style={styles.image} />

      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.detail}>Ordered on {item.date}</Text>
        <Text style={styles.price}>₹{item.price}</Text>

        <View
          style={[
            styles.statusBadge,
            item.status === 'Delivered' && styles.delivered,
            item.status === 'Shipped' && styles.shipped,
            item.status === 'Processing' && styles.processing,
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.header}>My Orders</Text>

        {orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You have no orders yet.</Text>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => item.id}
            renderItem={renderOrder}
            contentContainerStyle={styles.list}
          />
        )}
      </View>
    </SafeAreaView>
  )
}

export default Orders

const primaryColor = '#0d99ff'

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0f4f8',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: { flex: 1 },
  header: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    color: primaryColor,
    marginTop: 10,
    marginBottom: 15,
  },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    alignItems: 'center',
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 14,
  },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: '#222', marginBottom: 2 },
  detail: { fontSize: 13, color: '#666', marginBottom: 4 },
  price: { fontSize: 15, fontWeight: '600', color: '#333' },
  statusBadge: {
    marginTop: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  delivered: { backgroundColor: 'green' },
  shipped: { backgroundColor: primaryColor },
  processing: { backgroundColor: 'orange' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#888' },
})
