import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, TextInput, RadioButton, Button, Card, Portal, Dialog } from 'react-native-paper';
import { MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import ConfettiCannon from 'react-native-confetti-cannon';

const primaryColor = '#0d99ff';
const { width } = Dimensions.get('window');

export default function CheckoutScreen() {
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showDialog, setShowDialog] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handlePlaceOrder = () => {
    setShowDialog(true);
  };

  // 🎉 Trigger confetti when dialog opens
  useEffect(() => {
    if (showDialog) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showDialog]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
        <Text style={styles.headerSubtitle}>Complete your purchase securely</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Shipping Address */}
        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="truck" size={20} color={primaryColor} />
            <Text style={styles.sectionTitle}>Shipping Address</Text>
          </View>
          <Card.Content>
            <TextInput
              mode="outlined"
              placeholder="Enter your full address"
              label="Full Address"
              value={address}
              onChangeText={setAddress}
              style={styles.input}
              outlineColor="#ccc"
              activeOutlineColor="#ccc"
            />
          </Card.Content>
        </Card>

        {/* Payment Method */}
        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="credit-card-outline" size={20} color={primaryColor} />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          <Card.Content>
            <RadioButton.Group onValueChange={setPaymentMethod} value={paymentMethod}>
              <RadioRow value="card" label="Credit / Debit Card" icon="credit-card" />
              <RadioRow value="paypal" label="PayPal" fontAwesomeIcon="paypal" />
              <RadioRow value="cod" label="Cash on Delivery" icon="truck-delivery" />
              <RadioRow value="applepay" label="Apple Pay" icon="apple" />
              <RadioRow value="googlepay" label="Google Pay" icon="google" />
              <RadioRow value="banktransfer" label="Bank Transfer" icon="bank" />
              <RadioRow value="upi" label="UPI" icon="qrcode" />
            </RadioButton.Group>
          </Card.Content>
        </Card>

        {/* Order Summary */}
        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="receipt" size={20} color={primaryColor} />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <Card.Content>
            <SummaryRow label="Subtotal" value="$120.00" />
            <SummaryRow label="Shipping" value="$5.00" />
            <SummaryRow label="Total" value="$125.00" bold highlight />
          </Card.Content>
        </Card>

        {/* Place Order Button */}
        <Button
          mode="contained"
          style={styles.button}
          labelStyle={{ fontSize: 16, fontWeight: '600' }}
          onPress={handlePlaceOrder}
        >
          Place Order
        </Button>
      </ScrollView>

      {/* 🎉 Confetti Cannon */}
      {showConfetti && (
        <ConfettiCannon
          count={180}
          origin={{ x: width / 2, y: 0 }}
          fadeOut
        />
      )}

      {/* Dialog */}
      <Portal>
        <Dialog
          visible={showDialog}
          onDismiss={() => setShowDialog(false)}
          style={{ borderRadius: 20 }}
        >
          <Dialog.Icon icon="check-circle" color={primaryColor} size={40} />
          <Dialog.Title style={{ textAlign: 'center', fontWeight: '700', fontSize: 20 }}>
            Order Placed 🎉
          </Dialog.Title>
          <Dialog.Content>
            <Text style={{ textAlign: 'center', fontSize: 15, color: '#333' }}>
              Your order has been placed successfully with{' '}
              <Text style={{ fontWeight: '600' }}>{paymentMethod}</Text>.
            </Text>
          </Dialog.Content>
          <Dialog.Actions style={{ justifyContent: 'center' }}>
            <Button
              mode="contained"
              onPress={() => setShowDialog(false)}
              style={styles.okButton}
              labelStyle={styles.okButtonLabel}
            >
              OK
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

/* ---------------------- Helpers ----------------------------- */
function RadioRow({ value, label, icon, fontAwesomeIcon }) {
  return (
    <View style={styles.radioRow}>
      <RadioButton value={value} color={primaryColor} />
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={primaryColor}
          style={{ marginRight: 6 }}
        />
      )}
      {fontAwesomeIcon && (
        <FontAwesome
          name={fontAwesomeIcon}
          size={20}
          color={primaryColor}
          style={{ marginRight: 6 }}
        />
      )}
      <Text>{label}</Text>
    </View>
  );
}

function SummaryRow({ label, value, bold, highlight }) {
  return (
    <View style={[styles.summaryRow, bold && styles.totalRow]}>
      <Text style={bold ? styles.totalText : styles.rowText}>{label}</Text>
      <Text style={[bold ? styles.totalText : styles.rowText, highlight && { color: primaryColor }]}>
        {value}
      </Text>
    </View>
  );
}

/* ---------------------- Styles ----------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: primaryColor,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#fff' },
  headerSubtitle: { fontSize: 14, color: '#e6f3ff', marginTop: 4 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: {
    marginBottom: 16,
    borderRadius: 16,
    elevation: 3,
    backgroundColor: '#fff',
    paddingVertical: 10,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingHorizontal: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginLeft: 6 },
  input: { marginTop: 8, borderRadius: 10 },
  radioRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rowText: { fontSize: 14, color: '#333' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  totalRow: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 8 },
  totalText: { fontWeight: 'bold', fontSize: 16 },
  button: {
    borderRadius: 14,
    backgroundColor: primaryColor,
    paddingVertical: 12,
    marginTop: 20,
  },
  okButton: {
    backgroundColor: primaryColor,
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 6,
    elevation: 3, // shadow on Android
    shadowColor: '#000', // shadow on iOS
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    shadowOpacity: 0.2,
  },
  okButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 1,
  },
});
