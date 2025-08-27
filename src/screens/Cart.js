import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Button, Card, Icon, IconButton } from 'react-native-paper';

export default function CartScreen({ navigation }) {
  const [cartItems, setCartItems] = useState([
    { id: 1, name: 'Product 1', price: 40, qty: 1, image: 'https://placehold.in/120x120' },
    { id: 2, name: 'Product 2', price: 80, qty: 2, image: 'https://placehold.in/120x120' },
  ]);

  const increaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const decreaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id && item.qty > 1 ? { ...item, qty: item.qty - 1 } : item
      )
    );
  };

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? 5 : 0;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Cart</Text>
        <Text style={styles.headerSubtitle}>Review your items before checkout</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        {/* Cart Items */}
        {cartItems.map((item) => (
          <Card key={item.id} style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <Image source={{ uri: item.image }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>${item.price}</Text>

                {/* Qty Controls */}
                <View style={styles.qtyRow}>
                  <IconButton
                    icon="minus-circle"
                    size={20}
                    onPress={() => decreaseQty(item.id)}
                  />
                  <Text style={styles.qtyText}>{item.qty}</Text>
                  <IconButton
                    icon="plus-circle"
                    size={20}
                    onPress={() => increaseQty(item.id)}
                  />
                </View>
              </View>
              <IconButton
                icon="delete"
                size={22}
                onPress={() => removeItem(item.id)}
              />
            </Card.Content>
          </Card>
        ))}

        {/* Order Summary */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Icon source="receipt" size={18} color="#333" />
              <Text style={styles.sectionTitle}>Order Summary</Text>
            </View>

            <SummaryRow label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            <SummaryRow label="Shipping" value={`$${shipping.toFixed(2)}`} />
            <SummaryRow label="Total" value={`$${total.toFixed(2)}`} bold highlight />
          </Card.Content>
        </Card>

        {/* Proceed to Checkout Button at End */}
        {cartItems.length > 0 && (
          <Button
            mode="contained"
            style={[styles.button, { marginTop: 10, marginBottom: 30 }]}
            labelStyle={{ fontSize: 16, fontWeight: '600' }}
            onPress={handleCheckout}
          >
            Proceed to Checkout
          </Button>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const primaryColor = '#0d99ff';

function SummaryRow({ label, value, bold, highlight }) {
  return (
    <View style={[styles.summaryRow, bold && styles.totalRow]}>
      <Text style={bold ? styles.totalText : styles.rowText}>{label}</Text>
      <Text
        style={[
          bold ? styles.totalText : styles.rowText,
          highlight && { color: primaryColor },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: primaryColor,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e6f3ff',
    marginTop: 4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
    borderRadius: 16,
    elevation: 3,
    backgroundColor: '#fff',
    paddingVertical: 10,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 16,
    resizeMode: 'cover',
  },
  info: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  itemPrice: {
    fontSize: 14,
    color: '#555',
    marginBottom: 6,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 14,
    marginHorizontal: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 6,
  },
  rowText: {
    fontSize: 14,
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  totalRow: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
  },
  totalText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  button: {
    borderRadius: 14,
    backgroundColor: primaryColor,
    paddingVertical: 12,
  },
});
