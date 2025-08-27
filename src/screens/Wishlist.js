import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import { useAuth } from '../../App';
import { useNavigation } from '@react-navigation/native';

const Wishlist = () => {
  const { isLoggedIn } = useAuth();
  const navigation = useNavigation();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (!isLoggedIn) {
      navigation.replace('Login');
    } else {
      setWishlist([
        {
          id: '1',
          title: 'Noise Cancelling Headphones',
          price: 2999,
          image: 'https://placehold.in/120x120?text=Headphones',
        },
        {
          id: '2',
          title: 'Smartwatch',
          price: 4999,
          image: 'https://placehold.in/120x120?text=Smartwatch',
        },
      ]);
    }
  }, [isLoggedIn, navigation]);

  if (!isLoggedIn) return null;

  const renderWishlistItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>₹{item.price}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.addButton} activeOpacity={0.7}>
        <Text style={styles.addButtonText}>Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.header}>My Wishlist</Text>

        {wishlist.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Your wishlist is empty.</Text>
          </View>
        ) : (
          <FlatList
            data={wishlist}
            keyExtractor={(item) => item.id}
            renderItem={renderWishlistItem}
            contentContainerStyle={styles.list}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default Wishlist;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: { flex: 1 },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#0d99ff',
    marginVertical: 12,
  },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#eee',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  priceContainer: {
    backgroundColor: '#e6f0ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  price: {
    fontSize: 14,
    color: '#0d99ff',
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#0d99ff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#888' },
});
