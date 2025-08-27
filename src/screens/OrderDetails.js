import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  FlatList,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const G = 8; // grid
const stylesVars = {
  primary: "#0d99ff",
  pending: "#dcdcdc",
  cardBg: "#fff",
};

const statusSteps = [
  { key: "Ordered", label: "Ordered", icon: <Ionicons name="cart-outline" size={22} /> },
  { key: "Processing", label: "Processing", icon: <Ionicons name="time-outline" size={22} /> },
  { key: "Shipped", label: "Shipped", icon: <MaterialCommunityIcons name="truck-fast" size={22} /> },
  { key: "OutForDelivery", label: "Out for Delivery", icon: <FontAwesome5 name="motorcycle" size={20} /> },
  { key: "Delivered", label: "Delivered", icon: <Ionicons name="checkmark-done-circle-outline" size={22} /> },
];

const OrderDetails = ({ route }) => {
  const navigation = useNavigation();
  const { order } = route.params || {};
  const recentlyViewed = order?.recentlyViewed || [];

  if (!order) return null;

  const orderSequence = ["Ordered", "Processing", "Shipped", "OutForDelivery", "Delivered"];
  const currentIndex = orderSequence.indexOf(order.status);

  const getStepColor = (stepIndex) => (stepIndex <= currentIndex ? stylesVars.primary : stylesVars.pending);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </Pressable>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={styles.iconButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Product Image Card */}
        <View style={styles.imageCard}>
          <Image
            source={{ uri: order.image || "https://placehold.in/120" }}
            style={styles.heroImage}
          />
          <View style={styles.heroInfo}>
            <Text style={styles.heroTitle}>{order.title}</Text>
            <Text style={styles.heroPrice}>₹{order.price}</Text>
            <Text style={styles.heroMeta}>Order #{order.id} • Placed on {order.date}</Text>
          </View>
        </View>

        {/* Status Tracker */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          <View style={styles.progressContainer}>
            {statusSteps.map((step, index) => {
              const color = getStepColor(index);
              return (
                <View key={step.key} style={styles.stepContainer}>
                  <View style={[styles.circle, { borderColor: color, backgroundColor: index <= currentIndex ? color : "#fff" }]}>
                    {React.cloneElement(step.icon, { color: index <= currentIndex ? "#fff" : color })}
                  </View>
                  <Text style={[styles.stepLabel, { color }]}>{step.label}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.deliveryDate}>
            Estimated Delivery: <Text style={styles.bold}>{order.estimatedDelivery}</Text>
          </Text>
        </View>

        {/* Delivery Address */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={18} color={stylesVars.primary} />
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity style={styles.editBtn}>
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.addressName}>{order.customerName}</Text>
          <Text style={styles.addressText}>{order.address}</Text>
          <Text style={styles.addressPhone}>📞 {order.phone}</Text>
        </View>

        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Item Total</Text>
            <Text style={styles.summaryValue}>₹{order.price}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>₹0</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={styles.summaryValue}>₹0</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotal}>Total</Text>
            <Text style={styles.summaryTotal}>₹{order.price}</Text>
          </View>
        </View>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={18} color={stylesVars.primary} />
              <Text style={styles.sectionTitle}>Recently Viewed</Text>
            </View>
            <FlatList
              data={recentlyViewed}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentList}
              renderItem={({ item }) => (
                <View style={styles.recentItem}>
                  <Image source={{ uri: item.image }} style={styles.recentImage} />
                  <Text style={styles.recentText} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
              )}
            />
          </View>
        )}

        {/* Footer Buttons */}
        <View style={styles.footerActions}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#eee" }]}>
            <Text style={[styles.actionText, { color: "#000" }]}>Need Help?</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: G * 2,
    paddingVertical: G * 1.5,
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  iconButton: { width: G * 5.5, height: G * 5.5, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16, fontWeight: "600", color: "#000" },
  scrollContent: { paddingBottom: G * 6 },

  // Product Hero
  imageCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    margin: G * 2,
    borderRadius: G * 1.5,
    padding: G * 2,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  heroImage: { width: 100, height: 100, borderRadius: G, marginRight: G * 2, resizeMode: "cover" },
  heroInfo: { flex: 1, justifyContent: "center" },
  heroTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  heroPrice: { fontSize: 15, color: stylesVars.primary, fontWeight: "600", marginBottom: 2 },
  heroMeta: { fontSize: 12, color: "#666" },

  // Status
  card: {
    backgroundColor: "#fff",
    padding: G * 2,
    marginHorizontal: G * 2,
    marginTop: G * 1.5,
    borderRadius: G * 1.5,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: { fontSize: 14, fontWeight: "600", marginBottom: G },
  progressContainer: { flexDirection: "row", justifyContent: "space-between", marginTop: G },
  stepContainer: { alignItems: "center", flex: 1 },
  circle: {
    width: G * 5,
    height: G * 5,
    borderRadius: G * 2.5,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: { fontSize: 11, marginTop: 4, textAlign: "center" },
  deliveryDate: { fontSize: 13, color: "#444", marginTop: G },
  bold: { fontWeight: "600" },

  // Address
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: G },
  editBtn: { marginLeft: "auto", paddingHorizontal: 10, paddingVertical: 2 },
  editBtnText: { color: stylesVars.primary, fontSize: 12, fontWeight: "500" },
  addressName: { fontSize: 13, fontWeight: "500", marginBottom: G / 2 },
  addressText: { fontSize: 13, color: "#333", marginBottom: G / 2 },
  addressPhone: { fontSize: 13, color: "#333" },

  // Summary
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  summaryLabel: { fontSize: 13, color: "#555" },
  summaryValue: { fontSize: 13, fontWeight: "500" },
  summaryTotal: { fontSize: 14, fontWeight: "600" },

  // Recently Viewed
  recentList: { paddingTop: G / 2, paddingRight: G * 1.5 },
  recentItem: { marginRight: G * 1.5, width: G * 11, alignItems: "center" },
  recentImage: { width: G * 10, height: G * 10, borderRadius: G },
  recentText: { fontSize: 12, color: "#333", marginTop: G / 2, textAlign: "center" },

  // Footer Buttons
  footerActions: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginHorizontal: G * 2,
    marginVertical: G * 2,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: G * 1.5,
    marginHorizontal: G,
    borderRadius: G,
    alignItems: "center",
  },
  actionText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});

export default OrderDetails;
