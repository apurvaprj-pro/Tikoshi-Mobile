import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ITEM_SPACING = 8;
const EDGE_PADDING = 8;
const DEFAULT_ITEM_WIDTH =
  (SCREEN_WIDTH - EDGE_PADDING * 2 - ITEM_SPACING * 2) / 3;

// Dummy deals
const deals = [
  {
    id: 1,
    name: 'Smartphone XYZ',
    price: 15999,
    image: require('../../assets/product.png'),
    discountEnds: new Date(new Date().getTime() + 1000 * 60 * 60 * 5), // 5h
  },
  {
    id: 2,
    name: 'Running Shoes',
    price: 999,
    image: require('../../assets/product.png'),
    discountEnds: new Date(new Date().getTime() + 1000 * 60 * 45), // 45m
  },
  {
    id: 3,
    name: 'Bluetooth Speaker',
    price: 1299,
    image: require('../../assets/product.png'),
    discountEnds: new Date(new Date().getTime() + 20 * 1000), // 20s
  },
  {
    id: 4,
    name: 'Smartwatch Pro',
    price: 3999,
    image: require('../../assets/product.png'),
    discountEnds: new Date(new Date().getTime() + 5 * 1000), // 5s
  },
];

function formatINR(value) {
  if (value == null) return '';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `₹${String(value)}`;
  }
}

const TopDeals = ({ title = 'Top Deals', itemWidth = DEFAULT_ITEM_WIDTH }) => {
  const flatRef = useRef(null);
  const snapInterval = useMemo(() => itemWidth + ITEM_SPACING, [itemWidth]);
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    const timer = setInterval(() => {
      const updatedTimes = {};
      deals.forEach(({ id, discountEnds }) => {
        const diff = discountEnds - new Date();
        if (diff > 0) {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          updatedTimes[id] = `${hours}h ${minutes}m ${seconds}s`;
        } else {
          updatedTimes[id] = 'Expired';
        }
      });
      setTimeLeft(updatedTimes);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderItem = ({ item }) => {
    return (
      <View style={[styles.card, { width: itemWidth }]}>
        <Image source={item.image} style={styles.image} resizeMode="cover" />
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.price}>{formatINR(item.price)}</Text>
        <Text style={styles.timer}>
          Ends in: <Text style={styles.timerBold}>{timeLeft[item.id] || '...'}</Text>
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
          onPress={() => console.log('Shop Now:', item.name)}
        >
          <Text style={styles.ctaText}>Shop Now</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        ref={flatRef}
        data={deals}
        keyExtractor={(item) => String(item.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ width: ITEM_SPACING }} />}
        snapToInterval={snapInterval}
        snapToAlignment="start"
        decelerationRate="fast"
        scrollEventThrottle={16}
        renderItem={renderItem}
        getItemLayout={(_, index) => ({
          length: snapInterval,
          offset: index * snapInterval,
          index,
        })}
        initialNumToRender={4}
        removeClippedSubviews
      />
    </View>
  );
};

export default TopDeals;

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: EDGE_PADDING,
    paddingVertical: 8,
  },
    title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
    marginLeft: 8, // 👈 Add gap from left
  },
  listContent: {
    paddingHorizontal: EDGE_PADDING,
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
  },
  image: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#f3f4f6',
  },
  name: {
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
  },
  price: {
    marginTop: 2,
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 12,
  },
  timer: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    marginBottom: 6,
  },
  timerBold: {
    fontWeight: '600',
    color: '#111827',
  },
  ctaButton: {
    width: '100%',
    backgroundColor: '#0d99ff',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  ctaButtonPressed: {
    backgroundColor: '#3765e3ff'
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});
