import React, { useState, useEffect, useMemo } from 'react'
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  FlatList,
  StatusBar
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation, useRoute } from '@react-navigation/native'
import { getApi } from '../baseAPIService'
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window')
const IMAGE_SIZE = width - 80

const ProductDetails = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { productId } = route.params
  
  const [product, setProduct] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)

  const normalizeProduct = (p) => {
    const parseImages = (str) =>
      str
        ? str
            .split(',')
            .map((i) => i.split('|')[1]?.trim() || i.trim())
            .filter(Boolean)
        : []
    const imagesFromArray = Array.isArray(p.images)
      ? p.images.map((img) => img.imageURL).filter(Boolean)
      : []
    const images = imagesFromArray.length
      ? imagesFromArray
      : parseImages(p.productImages)

    return {
      id: p.productID,
      name: p.product_Name ?? 'Unnamed product',
      brand: p.brand ?? 'Unknown Brand',
      description: p.description ?? '',
      price: p.selling_Price ?? p.mrp ?? 0,
      mrp: p.mrp ?? null,
      sellerCompanyName: p.sellerCompanyName ?? 'Seller',
      categoryName: p.categoryName ?? null,
      subCategoryLevel1Name: p.subCategoryLevel1Name ?? null,
      subCategoryLevel2Name: p.subCategoryLevel2Name ?? null,
      subCategoryLevel3Name: p.subCategoryLevel3Name ?? null,
      subCategoryLevel3ImageURL: p.subCategoryLevel3ImageURL ?? null,
      quantityStock: Number(p.quantity_Stock ?? 0),
      country_Of_Origin: p.country_Of_Origin ?? 'Unknown',
      lowStockThreshold: Number(p.low_Stock_Threshold ?? 0),
      minOrderQty: p.minimum_Order_Quantity ?? 1,
      maxOrderQty: p.maximum_Order_Quantity ?? null,
      weight: p.weight ?? null,
      dimensions: {
        length: p.dimension_Length ?? null,
        width: p.dimension_Width ?? null,
        height: p.dimension_Height ?? null,
      },
      shippingCharges: p.shipping_Charges ?? null,
      deliveryTimeEstimate: p.delivery_Time_Estimate ?? null,
      isActive: typeof p.isActive === 'boolean' ? p.isActive : p.isActive === 1,
      images,
      raw: p,
    }
  }

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await getApi('Products/GetProduct')
        const data = res?.data?.data ?? []
        const normalized = data.map(normalizeProduct)
        setAllProducts(normalized)
        const found = normalized.find((p) => String(p.id) === String(productId))
        setProduct(found || null)
      } catch (err) {
        console.error('Failed to fetch products:', err)
        Alert.alert('Error', 'Failed to load product details')
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [productId])

  const numericPrice = useMemo(() => {
    if (!product) return 0
    const p = Number(product.price)
    return Number.isFinite(p) ? p : 0
  }, [product])

  const numericMrp = useMemo(() => {
    if (!product) return null
    const m = product.mrp == null ? null : Number(product.mrp)
    return m && Number.isFinite(m) ? m : null
  }, [product])

  const displayPrice = useMemo(() => numericPrice, [numericPrice])
  const displayMrp = useMemo(() => numericMrp, [numericMrp])

  const discountPercent = useMemo(() => {
    if (!displayMrp || displayMrp <= 0 || displayPrice >= displayMrp) return 0
    return Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
  }, [displayPrice, displayMrp])

  const staticRating = 4.5

  const recommendedProducts = useMemo(() => {
    if (!product) return []
    const basePrice = Number(product.price) || 1
    return allProducts
      .filter((p) => p.id !== product.id && p.quantityStock > 0)
      .map((p) => {
        let score = 0
        if (p.categoryName === product.categoryName) score += 5
        if (p.subCategoryLevel1Name === product.subCategoryLevel1Name) score += 3
        if (p.subCategoryLevel2Name === product.subCategoryLevel2Name) score += 2
        const priceDiff = Math.abs(Number(p.price) - Number(product.price)) / basePrice
        if (priceDiff <= 0.2) score += 2
        return { ...p, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
  }, [product, allProducts])

  const renderStars = (rating = 0) => {
    const rounded = Math.round(rating * 2) / 2
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text key={i} style={styles.star}>
          {i <= Math.floor(rounded) ? '★' : i === Math.ceil(rounded) && rounded % 1 === 0.5 ? '★' : '☆'}
        </Text>
      )
    }
    return <View style={styles.starsContainer}>{stars}</View>
  }

  const handleAddToCart = async (product) => {
    try {
      const cartData = await AsyncStorage.getItem('cartItems')
      const existingCart = cartData ? JSON.parse(cartData) : []
      const existingItem = existingCart.find((item) => item.id === product.id)

      const updatedCart = existingItem
        ? existingCart.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          )
        : [...existingCart, { ...product, quantity: 1 }]

      await AsyncStorage.setItem('cartItems', JSON.stringify(updatedCart))
      Alert.alert('Success', 'Added to cart!', [{ text: 'OK' }])
    } catch (error) {
      console.error('Error adding to cart:', error)
      Alert.alert('Error', 'Failed to add to cart')
    }
  }

  const handleBuyNow = async (product) => {
    try {
      const buyNowItem = { ...product, quantity: 1 }
      await AsyncStorage.setItem('buyNowItem', JSON.stringify(buyNowItem))
      navigation.navigate('Checkout', { mode: 'buy-now' })
    } catch (error) {
      console.error('Error in buy now:', error)
      Alert.alert('Error', 'Failed to process buy now')
    }
  }

  const renderRecommendedProduct = ({ item: p }) => {
    const imgSrc = p.images[0] || p.subCategoryLevel3ImageURL || ''
    const price = Number(p.price).toFixed(2)
    const mrp = p.mrp != null ? Number(p.mrp).toFixed(2) : null
    const inStock = p.quantityStock > 0

    return (
      <TouchableOpacity
        style={styles.recommendedCard}
        onPress={() => navigation.push('ProductDetail', { productId: p.id })}
        activeOpacity={0.7}
      >
        <View style={styles.recommendedImageContainer}>
          {imgSrc ? (
            <Image
              source={{ uri: imgSrc }}
              style={styles.recommendedImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.noImageContainer}>
              <Text style={styles.noImageText}>No image</Text>
            </View>
          )}
        </View>

        <View style={styles.recommendedContent}>
          <Text style={styles.recommendedName} numberOfLines={2}>
            {p.name}
          </Text>
          
          <View style={styles.recommendedPriceRow}>
            {mrp && <Text style={styles.recommendedMrp}>₹{mrp}</Text>}
            <Text style={styles.recommendedPrice}>₹{price}</Text>
          </View>
          
          <Text style={styles.recommendedSeller} numberOfLines={1}>
            {p.sellerCompanyName}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.recommendedAddButton,
            !inStock && styles.recommendedAddButtonDisabled
          ]}
          onPress={() => inStock && handleAddToCart(p)}
          disabled={!inStock}
          activeOpacity={0.8}
        >
          <Text style={styles.recommendedAddText}>
            {inStock ? 'Add to Cart' : 'Unavailable'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0d99ff" />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Product not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const images = product.images.length
    ? product.images
    : [product.subCategoryLevel3ImageURL || '']

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.headerButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Product Details
        </Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Image Gallery */}
        <View style={styles.imageSection}>
          <View style={styles.mainImageContainer}>
            <Image
              source={{ uri: images[selectedImage] || '' }}
              style={styles.mainImage}
              resizeMode="contain"
            />
          </View>
          
          {images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailScroll}
              contentContainerStyle={styles.thumbnailContainer}
            >
              {images.map((img, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setSelectedImage(i)}
                  style={[
                    styles.thumbnail,
                    selectedImage === i && styles.thumbnailSelected
                  ]}
                  activeOpacity={0.7}
                >
                  <Image
                    source={{ uri: img }}
                    style={styles.thumbnailImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          <Text style={styles.productName}>{product.name}</Text>
          
          {product.brand && (
            <Text style={styles.brandText}>Brand: {product.brand}</Text>
          )}

          <View style={styles.ratingRow}>
            {renderStars(staticRating)}
            <Text style={styles.ratingText}>{staticRating}</Text>
          </View>

          {/* Price Section */}
          <View style={styles.priceSection}>
            <View style={styles.priceRow}>
              {discountPercent > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{discountPercent}%</Text>
                </View>
              )}
              <Text style={styles.price}>₹{displayPrice.toLocaleString()}</Text>
            </View>
            
            {displayMrp != null && (
              <Text style={styles.mrpText}>
                M.R.P.: <Text style={styles.mrpStrike}>₹{displayMrp.toLocaleString()}</Text>
              </Text>
            )}

            <View style={[
              styles.stockBadge,
              product.quantityStock === 0 ? styles.stockBadgeInactive : styles.stockBadgeActive
            ]}>
              <Text style={styles.stockBadgeText}>
                {product.quantityStock === 0 ? 'Out of Stock' : 'In Stock'}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>About this item</Text>
            <View style={styles.descriptionList}>
              {product.description
                .split(/\r?\n/)
                .filter((line) => line.trim() !== '')
                .map((line, i) => (
                  <View key={i} style={styles.descriptionItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.descriptionText}>{line.trim()}</Text>
                  </View>
                ))}
            </View>
          </View>

          {/* Recommended Products */}
          {recommendedProducts.length > 0 && (
            <View style={styles.recommendedSection}>
              <Text style={styles.sectionTitle}>You may also like</Text>
              <FlatList
                data={recommendedProducts}
                renderItem={renderRecommendedProduct}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recommendedList}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      {product.quantityStock > 0 ? (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.addToCartButton]}
            onPress={() => handleAddToCart(product)}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>ADD TO CART</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.buyNowButton]}
            onPress={() => handleBuyNow(product)}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>BUY NOW</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.outOfStockButton]}
            disabled
          >
            <Text style={styles.actionButtonText}>Out of Stock</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2
  },
  headerButton: {
    width: 60
  },
  headerButtonText: {
    fontSize: 14,
    color: '#0d99ff',
    fontWeight: '600'
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    textAlign: 'center'
  },
  scrollView: {
    flex: 1
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 20
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#0d99ff',
    borderRadius: 8
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  imageSection: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  mainImageContainer: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    alignSelf: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    overflow: 'hidden'
  },
  mainImage: {
    width: '100%',
    height: '100%'
  },
  thumbnailScroll: {
    marginTop: 16
  },
  thumbnailContainer: {
    paddingHorizontal: 16,
    gap: 12
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    marginRight: 8
  },
  thumbnailSelected: {
    borderColor: '#0d99ff'
  },
  thumbnailImage: {
    width: '100%',
    height: '100%'
  },
  infoSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8
  },
  brandText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 6
  },
  star: {
    fontSize: 16,
    color: '#FF6200',
    marginRight: 2
  },
  ratingText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600'
  },
  priceSection: {
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb'
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  discountBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 12
  },
  discountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0d99ff'
  },
  mrpText: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12
  },
  mrpStrike: {
    textDecorationLine: 'line-through'
  },
  stockBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  stockBadgeActive: {
    backgroundColor: '#10b981'
  },
  stockBadgeInactive: {
    backgroundColor: '#6b7280'
  },
  stockBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  descriptionSection: {
    paddingTop: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12
  },
  descriptionList: {
    gap: 8
  },
  descriptionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  bullet: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
    marginTop: 2
  },
  descriptionText: {
    flex: 1,
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20
  },
  recommendedSection: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb'
  },
  recommendedList: {
    paddingVertical: 8
  },
  recommendedCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  recommendedImageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#f9fafb'
  },
  recommendedImage: {
    width: '100%',
    height: '100%'
  },
  noImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  noImageText: {
    fontSize: 12,
    color: '#9ca3af'
  },
  recommendedContent: {
    padding: 8
  },
  recommendedName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
    height: 32
  },
  recommendedPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2
  },
  recommendedMrp: {
    fontSize: 10,
    color: '#6b7280',
    textDecorationLine: 'line-through'
  },
  recommendedPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0d99ff'
  },
  recommendedSeller: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 2
  },
  recommendedAddButton: {
    backgroundColor: '#0d99ff',
    paddingVertical: 8,
    alignItems: 'center'
  },
  recommendedAddButtonDisabled: {
    backgroundColor: '#d1d5db'
  },
  recommendedAddText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600'
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  addToCartButton: {
    backgroundColor: '#FF6200'
  },
  buyNowButton: {
    backgroundColor: '#0d99ff'
  },
  outOfStockButton: {
    backgroundColor: '#9ca3af'
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5
  }
})

export default ProductDetails