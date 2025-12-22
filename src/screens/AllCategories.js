import React, { useRef, useCallback, useMemo, useState, useEffect } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getApi } from '../baseAPIService';

// Constants
const NAVIGATION_WIDTH = 90;
const CATEGORY_IMAGE_SIZE = 35;
const SCROLL_ANIMATION_DURATION = 300;

const { height: screenHeight } = Dimensions.get('window');

// Nav Item component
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
      Animated.spring(scaleValue, { toValue: 0.95, useNativeDriver: true, tension: 300, friction: 10 }),
      Animated.timing(opacityValue, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  }, [scaleValue, opacityValue]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleValue, { toValue: 1, useNativeDriver: true, tension: 300, friction: 10 }),
      Animated.timing(opacityValue, { toValue: 0.8, duration: 150, useNativeDriver: true }),
    ]).start();
  }, [scaleValue, opacityValue]);

  const handlePress = useCallback(() => {
    onPress(category.id);
  }, [onPress, category.id]);

  return (
    <Animated.View style={[{ transform: [{ scale: scaleValue }] }, { opacity: opacityValue }]}>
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

// Category Section component
const CategorySection = React.memo(({ category, onLayout }) => {
  // Flatten subcategory names for display. If you have real nested data, you can render deeper.
  const subcategories = useMemo(() => {
    const subs = [];

    // level1
    (category.level1 || []).forEach((l1) => {
      subs.push({ id: `${category.id}-l1-${l1.id}`, name: l1.name });
      // level2
      (l1.level2 || []).forEach((l2) => {
        subs.push({ id: `${category.id}-l2-${l2.id}`, name: l2.name });
        // level3
        (l2.level3 || []).forEach((l3) => {
          subs.push({ id: `${category.id}-l3-${l3.id}`, name: l3.name });
        });
      });
    });

    return subs;
  }, [category]);

  const handleLayout = useCallback((event) => {
    onLayout(category.id, event.nativeEvent.layout);
  }, [category.id, onLayout]);

  return (
    <View style={styles.categorySection} onLayout={handleLayout}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{category.name}</Text>
        <View style={[styles.sectionAccent, { backgroundColor: category.fallbackColor }]} />
      </View>
      {subcategories.map((subcategory, index) => (
        <TouchableOpacity
          key={subcategory.id}  // ✅ use deep unique id
          style={[
            styles.subCategoryItem,
            { transform: [{ translateY: index * -0.5 }] }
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
  const insets = useSafeAreaInsets();
  const [categoryLayouts, setCategoryLayouts] = useState({});
  const [activeCategory, setActiveCategory] = useState(null);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const controllerRef = useRef(null);

  const fetchCategories = useCallback(async () => {
    // Use AbortController to cancel request if needed
    controllerRef.current = new AbortController();
    setLoading(true);

    try {
      const response = await getApi('CategoryMenu/GetAllCategory', {
        signal: controllerRef.current.signal,
      });

      const rows = response?.data?.data;
      if (!Array.isArray(rows)) {
        throw new Error('Invalid response format');
      }

      // Build hierarchy similar to web component's buildHierarchy
      const map = new Map();
      rows.forEach((r) => {
        const catId = r.categoryID;
        if (!map.has(catId)) {
          map.set(catId, {
            id: catId,
            name: r.categoryName,
            image: r.imageURL ?? r.image ?? '',
            fallbackColor: '#007AFF',
            level1: new Map(),
          });
        }
        const cat = map.get(catId);

        const l1Id = r.level1ID ?? r.level1Id;
        if (l1Id != null) {
          if (!cat.level1.has(l1Id)) {
            cat.level1.set(l1Id, { id: l1Id, name: r.categoryLevel1, level2: new Map() });
          }
          const l1 = cat.level1.get(l1Id);

          const l2Id = r.level2ID ?? r.level2Id;
          if (l2Id != null) {
            if (!l1.level2.has(l2Id)) {
              l1.level2.set(l2Id, { id: l2Id, name: r.categoryLevel2, level3: new Map() });
            }
            const l2 = l1.level2.get(l2Id);

            const l3Id = r.level3ID ?? r.level3Id;
            if (l3Id != null) {
              if (!l2.level3.has(l3Id)) {
                l2.level3.set(l3Id, { id: l3Id, name: r.categoryLevel3 });
              }
            }
          }
        }
      });

      const built = Array.from(map.values()).map((cat) => ({
        id: cat.id,
        name: cat.name,
        image: cat.image,
        fallbackColor: cat.fallbackColor,
        level1: Array.from(cat.level1.values()).map((l1) => ({
          id: l1.id,
          name: l1.name,
          level2: Array.from(l1.level2.values()).map((l2) => ({
            id: l2.id,
            name: l2.name,
            level3: Array.from(l2.level3.values()),
          })),
        })),
      }));

      setCategories(built);
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Request cancelled');
      } else {
        console.error('Error fetching categories', err);
        Alert.alert('Error', 'Unable to load categories.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchCategories]);

  const handleCategoryLayout = useCallback((categoryId, layout) => {
    setCategoryLayouts((prev) => ({ ...prev, [categoryId]: layout.y }));
  }, []);

  const handleScrollToCategory = useCallback((categoryId) => {
    const y = categoryLayouts[categoryId];
    if (y !== undefined && scrollRef.current) {
      scrollRef.current.scrollTo({ x: 0, y: y - 20, animated: true });
      setActiveCategory(categoryId);
      setTimeout(() => setActiveCategory(null), SCROLL_ANIMATION_DURATION + 100);
    }
  }, [categoryLayouts]);

  const renderNav = useMemo(() =>
    categories.map((cat) => (
      <CategoryNavItem
        key={`nav-${cat.id}`}
        category={cat}
        onPress={handleScrollToCategory}
        isActive={activeCategory === cat.id}
      />
    )),
    [categories, activeCategory, handleScrollToCategory]
  );

  const renderSections = useMemo(() =>
    categories.map((cat) => (
      <CategorySection
        key={`section-${cat.id}`}
        category={cat}
        onLayout={handleCategoryLayout}
      />
    )),
    [categories, handleCategoryLayout]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

    return (
    <SafeAreaView style={[styles.safeArea, { paddingBottom: insets.bottom }]}>
      <View style={styles.container}>
        {/* Navigation */}
        <View style={styles.navBarContainer}>
          <ScrollView
            style={styles.navBar}
            contentContainerStyle={[styles.navBarContent, { paddingBottom: insets.bottom }]}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {renderNav}
          </ScrollView>
        </View>

        {/* Sections */}
        <ScrollView
          ref={scrollRef}
          style={styles.content}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: 20 + insets.bottom }]}
          showsVerticalScrollIndicator={Platform.OS === 'ios'}
          bounces={Platform.OS === 'ios'}
          scrollEventThrottle={16}
        >
          {renderSections}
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