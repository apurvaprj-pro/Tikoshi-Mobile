import React, { useRef, useCallback, useMemo, useState } from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  Platform,
  Dimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Constants
const NAVIGATION_WIDTH = 90;
const CATEGORY_IMAGE_SIZE = 35;
const SCROLL_ANIMATION_DURATION = 300;

// Mock data with proper image URLs and fallbacks
const categories = [
  { id: 1, name: 'Fashion', image: 'https://picsum.photos/200/200?random=1', fallbackColor: '#FF6B6B' },
  { id: 2, name: 'Electronics', image: 'https://picsum.photos/200/200?random=2', fallbackColor: '#4ECDC4' },
  { id: 3, name: 'Home', image: 'https://picsum.photos/200/200?random=3', fallbackColor: '#45B7D1' },
  { id: 4, name: 'Beauty', image: 'https://picsum.photos/200/200?random=4', fallbackColor: '#96CEB4' },
  { id: 5, name: 'Toys', image: 'https://picsum.photos/200/200?random=5', fallbackColor: '#FFEAA7' },
  { id: 6, name: 'Sports', image: 'https://picsum.photos/200/200?random=6', fallbackColor: '#DDA0DD' },
  { id: 7, name: 'Books', image: 'https://picsum.photos/200/200?random=7', fallbackColor: '#98D8C8' },
  { id: 8, name: 'Grocery', image: 'https://picsum.photos/200/200?random=8', fallbackColor: '#F7DC6F' },
  { id: 9, name: 'Jewelry', image: 'https://picsum.photos/200/200?random=9', fallbackColor: '#BB8FCE' },
  { id: 10, name: 'Kids', image: 'https://picsum.photos/200/200?random=10', fallbackColor: '#85C1E9' },
];

// Get screen dimensions for responsive design
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const CategoryNavItem = React.memo(({ category, onPress, isActive }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const scaleValue = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(0.8)).current;

  const handleImageError = useCallback(() => {
    setImageError(true);
    setImageLoading(false);
  }, []);

  const handleImageLoad = useCallback(() => {
    setImageLoading(false);
  }, []);

  const handlePressIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleValue, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.timing(opacityValue, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleValue, opacityValue]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.timing(opacityValue, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleValue, opacityValue]);

  const handlePress = useCallback(() => {
    onPress(category.id);
  }, [onPress, category.id]);

  return (
    <Animated.View
      style={[
        { transform: [{ scale: scaleValue }] },
        { opacity: opacityValue }
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.navItem, isActive && styles.navItemActive]}
        accessibilityRole="button"
        accessibilityLabel={`Navigate to ${category.name} category`}
        accessibilityHint="Double tap to scroll to this category"
      >
        <View style={styles.imageContainer}>
          {!imageError ? (
            <>
              <Image 
                source={{ uri: category.image }} 
                style={styles.navImage}
                onError={handleImageError}
                onLoad={handleImageLoad}
                resizeMode="cover"
              />
              {imageLoading && (
                <View style={styles.imageLoader}>
                  <ActivityIndicator size="small" color="#666" />
                </View>
              )}
            </>
          ) : (
            <View style={[styles.fallbackImage, { backgroundColor: category.fallbackColor }]}>
              <Text style={styles.fallbackText}>
                {category.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          {isActive && <View style={styles.activeIndicator} />}
        </View>
        <Text style={[styles.navText, isActive && styles.navTextActive]} numberOfLines={2}>
          {category.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const CategorySection = React.memo(({ category, onLayout }) => {
  const subcategories = useMemo(() => 
    Array.from({ length: 5 }, (_, i) => ({
      id: `${category.id}-${i}`,
      name: `${category.name} Subcategory ${i + 1}`
    }))
  , [category.id, category.name]);

  const handleLayout = useCallback((event) => {
    onLayout(category.id, event.nativeEvent.layout);
  }, [category.id, onLayout]);

  return (
    <View
      style={styles.categorySection}
      onLayout={handleLayout}
    >
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{category.name}</Text>
        <View style={[styles.sectionAccent, { backgroundColor: categories.find(c => c.id === category.id)?.fallbackColor }]} />
      </View>
      {subcategories.map((subcategory, index) => (
        <TouchableOpacity 
          key={subcategory.id}
          style={[
            styles.subCategoryItem,
            { 
              transform: [{ translateY: index * -0.5 }],
              opacity: 1 - (index * 0.02),
            }
          ]}
          accessibilityRole="button"
          accessibilityLabel={subcategory.name}
        >
          <View style={styles.subCategoryContent}>
            <Text style={styles.subCategoryText}>{subcategory.name}</Text>
            <View style={styles.chevron}>
              <Text style={styles.chevronText}>›</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
});

const AllCategories = () => {
  const scrollRef = useRef(null);
  const [categoryLayouts, setCategoryLayouts] = useState({});
  const [activeCategory, setActiveCategory] = useState(null);

  const handleCategoryLayout = useCallback((categoryId, layout) => {
    setCategoryLayouts(prev => ({
      ...prev,
      [categoryId]: layout.y
    }));
  }, []);

  const handleScrollToCategory = useCallback((categoryId) => {
    const yPosition = categoryLayouts[categoryId];
    
    if (yPosition !== undefined && scrollRef.current) {
      try {
        scrollRef.current.scrollTo({ 
          x: 0, 
          y: yPosition - 20,
          animated: true 
        });
        setActiveCategory(categoryId);
        
        setTimeout(() => {
          setActiveCategory(null);
        }, SCROLL_ANIMATION_DURATION + 100);
      } catch (error) {
        console.warn('Scroll to category failed:', error);
        Alert.alert('Navigation Error', 'Unable to scroll to category. Please try again.');
      }
    }
  }, [categoryLayouts]);

  const renderNavigationItems = useMemo(() => 
    categories.map((category) => (
      <CategoryNavItem
        key={category.id}
        category={category}
        onPress={handleScrollToCategory}
        isActive={activeCategory === category.id}
      />
    ))
  , [handleScrollToCategory, activeCategory]);

  const renderCategorySection = useMemo(() =>
    categories.map((category) => (
      <CategorySection
        key={category.id}
        category={category}
        onLayout={handleCategoryLayout}
      />
    ))
  , [handleCategoryLayout]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Navigation Sidebar */}
        <View style={styles.navBarContainer}>
          <ScrollView 
            style={styles.navBar}
            contentContainerStyle={styles.navBarContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {renderNavigationItems}
          </ScrollView>
        </View>

        {/* Main Content */}
        <ScrollView 
          ref={scrollRef}
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={Platform.OS === 'ios'}
          bounces={Platform.OS === 'ios'}
          scrollEventThrottle={16}
          removeClippedSubviews={Platform.OS === 'android'}
        >
          {renderCategorySection}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#fafbfc'
  },
  
  container: { 
    flex: 1, 
    flexDirection: 'row' 
  },

  // Navigation styles
  navBarContainer: {
    width: NAVIGATION_WIDTH,
    backgroundColor: '#ffffff',
    borderRightWidth: 0,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 1, height: 0 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  navBar: {
    flex: 1,
  },
  navBarContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 8,
    minHeight: screenHeight - 200,
  },
  navItem: { 
    alignItems: 'center', 
    marginBottom: 24,
    width: 75,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    minHeight: 75,
    backgroundColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: '#f0f8ff',
    borderWidth: 1.5,
    borderColor: '#007AFF',
    ...Platform.select({
      ios: {
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  
  // Image styles
  imageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  navImage: { 
    width: CATEGORY_IMAGE_SIZE,
    height: CATEGORY_IMAGE_SIZE,
    borderRadius: CATEGORY_IMAGE_SIZE / 2,
    backgroundColor: '#f8f9fa',
    borderWidth: 1.5,
    borderColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  imageLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: CATEGORY_IMAGE_SIZE / 2,
  },
  fallbackImage: {
    width: CATEGORY_IMAGE_SIZE,
    height: CATEGORY_IMAGE_SIZE,
    borderRadius: CATEGORY_IMAGE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  fallbackText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  activeIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  navText: { 
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: 2,
    width: 70,
    lineHeight: 14,
    color: '#6c757d',
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  navTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },

  // Content styles
  content: {
    flex: 1,
    backgroundColor: '#fafbfc',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 200,
  },
  categorySection: { 
    paddingVertical: 28,
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: { 
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
    flex: 1,
  },
  sectionAccent: {
    width: 4,
    height: 24,
    borderRadius: 2,
    marginLeft: 12,
  },
  subCategoryItem: { 
    padding: 18,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e9ecef',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  subCategoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subCategoryText: {
    fontSize: 16,
    color: '#495057',
    fontWeight: '500',
    flex: 1,
    letterSpacing: 0.1,
  },
  chevron: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
  },
  chevronText: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '600',
  },
});

// Set display name for debugging
CategoryNavItem.displayName = 'CategoryNavItem';
CategorySection.displayName = 'CategorySection';

export default AllCategories;