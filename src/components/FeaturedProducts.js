import React, { useMemo, useRef } from 'react'
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

const ITEM_SPACING = 8
const EDGE_PADDING = 8
const DEFAULT_ITEM_WIDTH =
  (SCREEN_WIDTH - EDGE_PADDING * 2 - ITEM_SPACING * 2) / 3

function formatINR(value) {
  if (value == null) return ''
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `₹${String(value)}`
  }
}

// Local image - update path if your asset location differs
const localImage = require('../../assets/product.png')

const FeaturedProducts = ({ title = 'Featured Products', itemWidth = DEFAULT_ITEM_WIDTH, onPressProduct, onAddToCart }) => {
  const flatRef = useRef(null)
  const snapInterval = useMemo(() => itemWidth + ITEM_SPACING, [itemWidth])

  const products = Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    name: `Product ${i + 1}`,
    price: 999 * (i + 1),
    image: localImage,
  }))

  const renderItem = ({ item }) => {
    return (
      <Pressable
        onPress={() => onPressProduct?.(item)}
        style={[styles.card, { width: itemWidth }]}
        accessibilityRole="button"
        accessibilityLabel={item?.name || 'Product'}
      >
        <Image source={item.image} style={styles.image} resizeMode="cover" />

        <Text style={styles.name} numberOfLines={1}>
          {item?.name || 'Product'}
        </Text>

        <Text style={styles.price}>{formatINR(item?.price) || '—'}</Text>

        <Pressable
          onPress={() => onAddToCart?.(item)}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Add ${item?.name || 'product'} to cart`}
        >
          <Text style={styles.ctaText}>Add to Cart</Text>
        </Pressable>
      </Pressable>
    )
  }

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>

      <FlatList
        ref={flatRef}
        data={products}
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
        initialNumToRender={5}
        removeClippedSubviews
      />
    </View>
  )
}

export default FeaturedProducts

const styles = StyleSheet.create({
  section: {
    position: 'relative',
    paddingHorizontal: EDGE_PADDING,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
    paddingHorizontal: EDGE_PADDING,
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
    height: 80,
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
    marginBottom: 6,
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 12,
  },
  ctaButton: {
    width: '100%',
    backgroundColor: '#0d99ff',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  ctaButtonPressed: {
    backgroundColor: '#0b78c5ff',
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
})
