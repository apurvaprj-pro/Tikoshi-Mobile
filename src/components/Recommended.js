import React, { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Modal,
  ScrollView,
  RefreshControl,
  Alert
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation } from '@react-navigation/native'
import { getApi } from '../baseAPIService'

const { width } = Dimensions.get('window')
const CARD_PADDING = 12
const CARD_GAP = 12
const COLUMNS = 2
const CARD_WIDTH = (width - (CARD_PADDING * 2) - (CARD_GAP * (COLUMNS - 1))) / COLUMNS

const SkeletonCard = () => (
  <View style={styles.skeletonCard}>
    <View style={styles.skeletonImage} />
    <View style={styles.skeletonContent}>
      <View style={[styles.skeletonLine, { width: '75%' }]} />
      <View style={[styles.skeletonLine, { width: '50%', height: 12 }]} />
      <View style={[styles.skeletonLine, { height: 32 }]} />
    </View>
  </View>
)

// UPDATE 1: Accept "HeaderContent" prop from Home.js
const Recommended = ({ HeaderContent }) => {
  const navigation = useNavigation()
  const [allProducts, setAllProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filterModalVisible, setFilterModalVisible] = useState(false)
  const [selectedSort, setSelectedSort] = useState('')
  const [selectedFilters, setSelectedFilters] = useState({
    onSale: false,
    categories: [],
    brands: [],
    price: [0, 100000],
    rating: 0
  })

  // (Helper functions parseImages, normalizeProduct, handleAddToCart remain the same)
  const parseImages = (str = '') =>
    str ? str.split(',').map(s => (s.includes('|') ? s.split('|')[1].trim() : s.trim())).filter(Boolean) : []

  const normalizeProduct = p => {
    const imagesFromArray = Array.isArray(p.images) ? p.images.map(i => i.imageURL).filter(Boolean) : []
    const images = imagesFromArray.length ? imagesFromArray : parseImages(p.productImages)
    return {
      id: p.productID,
      name: p.product_Name ?? 'Unnamed product',
      seller: p.sellerCompanyName ?? 'Seller',
      mrp: p.mrp ?? null,
      sellingPrice: p.selling_Price ?? p.mrp ?? 0,
      images,
      subCategoryLevel3ImageURL: p.subCategoryLevel3ImageURL ?? null,
      quantityStock: Number(p.quantity_Stock ?? 0),
      lowStockThreshold: Number(p.low_Stock_Threshold ?? 0),
      onSale: Boolean(p.onSale ?? false),
      category: p.category ?? '',
      brand: p.brand ?? '',
      rating: p.rating ?? 0,
      createdAt: p.createdAt ?? '',
      maxOrderQty: p.maxOrderQty ?? 99,
      minOrderQty: p.minOrderQty ?? 1,
      raw: p
    }
  }

  const fetchProducts = async () => {
    try {
      const res = await getApi('Products/GetProduct')
      const normalized = (res?.data?.data ?? []).map(normalizeProduct)
      normalized.sort((a, b) => (b.quantityStock > 0 ? 1 : 0) - (a.quantityStock > 0 ? 1 : 0))
      setAllProducts(normalized)
      setFilteredProducts(normalized)
    } catch (err) {
      console.error(err)
      Alert.alert('Error', 'Failed to load products')
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    fetchProducts()
  }, [])

  const handleAddToCart = async (product) => {
    try {
      const cartData = await AsyncStorage.getItem('cartItems')
      const existingCart = cartData ? JSON.parse(cartData) : []
      const existingItem = existingCart.find(item => item.id === product.id)
      const normalizedProduct = {
        id: product.id,
        name: product.name,
        price: product.sellingPrice,
        selling_Price: product.sellingPrice,
        quantity: 1,
        images: product.images,
      }
      const updatedCart = existingItem
        ? existingCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...existingCart, normalizedProduct]
      await AsyncStorage.setItem('cartItems', JSON.stringify(updatedCart))
      Alert.alert('Success', 'Added to cart!')
    } catch (error) { Alert.alert('Error', 'Failed to add to cart') }
  }

  const applyFilters = () => {
    let temp = [...allProducts]
    if (selectedFilters.onSale) temp = temp.filter(p => p.onSale)
    if (selectedFilters.categories.length) 
      temp = temp.filter(p => selectedFilters.categories.includes(p.category))
    if (selectedFilters.brands.length) 
      temp = temp.filter(p => selectedFilters.brands.includes(p.brand))
    temp = temp.filter(p => p.sellingPrice >= selectedFilters.price[0] && p.sellingPrice <= selectedFilters.price[1])
    temp = temp.filter(p => p.rating >= selectedFilters.rating)

    if (selectedSort === 'priceAsc') temp.sort((a, b) => a.sellingPrice - b.sellingPrice)
    else if (selectedSort === 'priceDesc') temp.sort((a, b) => b.sellingPrice - a.sellingPrice)
    else if (selectedSort === 'bestRated') temp.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    else if (selectedSort === 'newest') temp.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    setFilteredProducts(temp)
    setFilterModalVisible(false)
  }

  const clearFilters = () => {
    setSelectedSort(''); 
    setSelectedFilters({ onSale: false, categories: [], brands: [], price: [0, 100000], rating: 0 });
    setFilteredProducts(allProducts);
  }

  const renderProduct = ({ item: product }) => {
    if (loading) return <SkeletonCard />
    const imgSrc = product.images[0] || product.subCategoryLevel3ImageURL || ''
    const inStock = product.quantityStock > 0

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetails', { productId: product.id })}
        activeOpacity={0.7}
      >
        <View style={styles.imageContainer}>
          {imgSrc ? <Image source={{ uri: imgSrc }} style={styles.productImage} resizeMode="contain" /> : <View style={styles.noImageContainer}><Text style={styles.noImageText}>No image</Text></View>}
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceText}>₹{Number(product.sellingPrice).toFixed(2)}</Text>
          </View>
          <Text style={styles.sellerText} numberOfLines={1}>{product.seller}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.addToCartButton, !inStock && styles.addToCartButtonDisabled]}
          onPress={() => inStock && handleAddToCart(product)}
          disabled={!inStock}
        >
          <Text style={styles.addToCartText}>{inStock ? 'Add to Cart' : 'Unavailable'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  const FilterModal = () => {
      const sortOptions = [
        { label: 'Price: Low to High', value: 'priceAsc' },
        { label: 'Price: High to Low', value: 'priceDesc' },
        { label: 'Best Rated', value: 'bestRated' },
        { label: 'Newest Arrivals', value: 'newest' }
      ]
  
      return (
        <Modal
          visible={filterModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Filters & Sort</Text>
                <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>
  
              <ScrollView style={styles.modalBody}>
                <Text style={styles.sectionTitle}>Sort By</Text>
                {sortOptions.map(option => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.sortOption,
                      selectedSort === option.value && styles.sortOptionSelected
                    ]}
                    onPress={() => setSelectedSort(option.value)}
                  >
                    <Text
                      style={[
                        styles.sortOptionText,
                        selectedSort === option.value && styles.sortOptionTextSelected
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
  
                <View style={styles.divider} />
  
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() =>
                    setSelectedFilters(prev => ({ ...prev, onSale: !prev.onSale }))
                  }
                >
                  <View
                    style={[
                      styles.checkbox,
                      selectedFilters.onSale && styles.checkboxChecked
                    ]}
                  >
                    {selectedFilters.onSale && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.checkboxLabel}>On Sale</Text>
                </TouchableOpacity>
              </ScrollView>
  
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={clearFilters}
                >
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={applyFilters}
                >
                  <Text style={styles.applyButtonText}>Apply Filters</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )
    }

  // UPDATE 2: Return a single FlatList. No separate loading return.
  return (
    <View style={styles.container}>
      <FlatList
        data={loading ? Array.from({ length: 6 }) : filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item, index) => loading ? `skel-${index}` : item.id.toString()}
        numColumns={COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        
        // UPDATE 3: Use the HeaderContent passed from Home.js
        ListHeaderComponent={
          <View>
            {HeaderContent} 
            <View style={styles.header}>
              <Text style={styles.title}>Recommended for You</Text>
              <TouchableOpacity style={styles.filterButton} onPress={() => setFilterModalVisible(true)}>
                <Text style={styles.filterButtonText}>Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d99ff']} />}
        ListEmptyComponent={!loading && <View style={styles.emptyContainer}><Text style={styles.emptyText}>No products found</Text></View>}
      />
      <FilterModal />
    </View>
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
    paddingHorizontal: CARD_PADDING,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827'
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#0d99ff',
    borderRadius: 8
  },
  filterButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  listContent: {
    paddingHorizontal: CARD_PADDING,
    paddingTop: CARD_GAP
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  productImage: {
    width: '100%',
    height: '100%'
  },
  noImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  noImageText: {
    color: '#9ca3af',
    fontSize: 12
  },
  cardContent: {
    padding: 12
  },
  productName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 6
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  mrpText: {
    fontSize: 12,
    color: '#6b7280',
    textDecorationLine: 'line-through'
  },
  priceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0d99ff'
  },
  sellerText: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2
  },
  addToCartButton: {
    backgroundColor: '#0d99ff',
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb'
  },
  addToCartButtonDisabled: {
    backgroundColor: '#d1d5db'
  },
  addToCartText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  skeletonCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden'
  },
  skeletonImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#e5e7eb'
  },
  skeletonContent: {
    padding: 12,
    gap: 8
  },
  skeletonLine: {
    height: 16,
    backgroundColor: '#e5e7eb',
    borderRadius: 4
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827'
  },
  closeButton: {
    fontSize: 24,
    color: '#6b7280'
  },
  modalBody: {
    padding: 20
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12
  },
  sortOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8
  },
  sortOptionSelected: {
    backgroundColor: '#eff6ff'
  },
  sortOptionText: {
    fontSize: 14,
    color: '#374151'
  },
  sortOptionTextSelected: {
    color: '#0d99ff',
    fontWeight: '600'
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 16
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#0d99ff',
    borderColor: '#0d99ff'
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#374151'
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb'
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center'
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151'
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#0d99ff',
    alignItems: 'center'
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af'
  }
})

export default Recommended;