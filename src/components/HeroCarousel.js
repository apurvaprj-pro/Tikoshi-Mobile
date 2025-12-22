// HeroCarousel.js
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native';
import Swiper from 'react-native-swiper';
// Assuming getApi is correctly imported from your baseAPIService
import { getApi } from '../baseAPIService'; 

// Recommended fallback ratio (e.g., 16:9 widescreen or your current value)
const FALLBACK_ASPECT_RATIO = 1360 / 400; 

const HeroCarousel = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  // Use a state structure that holds { index: ratio }
  const [imageRatios, setImageRatios] = useState({}); 
  const [activeIndex, setActiveIndex] = useState(0);

  // Use a ref to manage the mounted state for cleanup/avoiding memory leaks
  const mountedRef = useRef(true);

  // 1. Dimension Listener Effect (Handles screen rotation/resizing)
  useEffect(() => {
    // This is the preferred modern way to add dimension listeners
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });

    // Cleanup function
    return () => {
      subscription.remove();
    };
  }, []);

  // 2. Data Fetching and Image Ratio Calculation Effect
  useEffect(() => {
    mountedRef.current = true; // Set mounted state

    const fetchBanners = async () => {
      setLoading(true);
      try {
        const res = await getApi('Banner/GetAllBanners');
        const data = res?.data?.data;
        
        if (Array.isArray(data) && mountedRef.current) {
          setBanners(data);
          
          // Use Promise.all to handle all getSize calls concurrently
          const ratioPromises = data.map((b, idx) => {
            return new Promise(resolve => {
              const uri = b.imageURL;
              if (!uri) return resolve({ index: idx, ratio: FALLBACK_ASPECT_RATIO });

              Image.getSize(
                uri,
                (width, height) => {
                  const ratio = (width > 0 && height > 0) ? width / height : FALLBACK_ASPECT_RATIO;
                  resolve({ index: idx, ratio });
                },
                // Failure in getSize will result in the logged warnings you saw
                err => {
                  resolve({ index: idx, ratio: FALLBACK_ASPECT_RATIO });
                }
              );
            });
          });

          const results = await Promise.all(ratioPromises);
          
          if (mountedRef.current) {
            const ratios = results.reduce((acc, { index, ratio }) => {
              acc[index] = ratio;
              return acc;
            }, {});
            setImageRatios(ratios);
          }

        } else if (mountedRef.current) {
          setBanners([]);
          console.warn('Unexpected banner response structure or no data.');
        }

      } catch (error) {
        console.error('Failed to load banners:', error);
        if (mountedRef.current) setBanners([]);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    fetchBanners();

    // Cleanup for mountedRef
    return () => {
      mountedRef.current = false;
    };
  }, []); // Empty dependency array: runs only on mount

  // 3. Memoized Height Calculation Functions
  const computeHeightForIndex = (idx) => {
    // Fallback order: Specific ratio -> First ratio -> Default fallback
    const ratio = imageRatios[idx] ?? imageRatios[0] ?? FALLBACK_ASPECT_RATIO;
    return screenWidth / ratio;
  };

  const bannerHeight = useMemo(() => {
    if (!banners.length) {
      return screenWidth / FALLBACK_ASPECT_RATIO;
    }
    // Calculate height based on the currently active slide's ratio
    return computeHeightForIndex(activeIndex);
  }, [banners, activeIndex, imageRatios, screenWidth]);


  // --- Render Logic ---

  if (loading) {
    return (
      <View style={[styles.loader, { width: screenWidth, height: bannerHeight }]}>
        <ActivityIndicator size="large" color="#0d99ff" />
      </View>
    );
  }

  if (!banners.length) {
    return (
      <View style={[styles.noBanner, { width: screenWidth, height: bannerHeight }]}>
        <Text style={styles.noBannerText}>No Banner found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: screenWidth, height: bannerHeight }]}>
      <Swiper
        autoplay
        autoplayTimeout={3}
        showsPagination
        loop
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}
        paginationStyle={{ bottom: 3 }}
        // Update active index to recalculate overall container height
        onIndexChanged={index => setActiveIndex(index)}
        // Ensures proper view management on Android
        removeClippedSubviews={Platform.OS === 'android'} 
      >
        {banners.map((banner, idx) => {
          const slideHeight = computeHeightForIndex(idx);
          
          return (
            <View 
              key={idx} 
              // Set the slide container dimensions based on the calculated ratio
              style={{ width: screenWidth, height: slideHeight }}
            >
              <Image
                source={{ uri: banner.imageURL }}
                style={{ width: screenWidth, height: slideHeight }}
                resizeMode="cover"
                // The onError prop here catches the load failure in the UI, 
                // which often happens concurrently with the getSize failure.
                onError={e => {
                  console.error('Final Image Load Error:', banner.imageURL, e.nativeEvent.error);
                  // Optionally render a simple placeholder here if needed
                }}
              />
            </View>
          );
        })}
      </Swiper>
    </View>
  );
};

export default HeroCarousel;

// ... (Your StyleSheet remains the same)
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  loader: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  noBanner: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f1f1',
  },
  noBannerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
  },
  dot: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    width: 6,
    height: 6,
    borderRadius: 3,
    margin: 3,
  },
  activeDot: {
    backgroundColor: '#0d99ff',
    width: 8,
    height: 8,
    borderRadius: 4,
    margin: 3,
  },
});