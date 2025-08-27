import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet, Dimensions, ActivityIndicator, Text } from 'react-native';
import Swiper from 'react-native-swiper';

const BANNER_ASPECT_RATIO = 1360 / 400; // ≈ 3.4

const HeroCarousel = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);

  useEffect(() => {
    const handler = ({ window }) => setScreenWidth(window.width);

    const sub = Dimensions.addEventListener?.('change', handler);
    if (!sub) {
      Dimensions.addEventListener('change', handler); // RN < 0.65
    }

    const placeholderBanners = [
      require('../../assets/banner-img/1.jpg'),
      require('../../assets/banner-img/2.jpg'),
      require('../../assets/banner-img/3.jpg'),
      require('../../assets/banner-img/4.jpg'),
      require('../../assets/banner-img/5.jpg'),
      require('../../assets/banner-img/6.jpg'),
    ];

    const t = setTimeout(() => {
      setBanners(placeholderBanners);
      setLoading(false);
    }, 500);

    return () => {
      clearTimeout(t);
      if (sub && typeof sub.remove === 'function') sub.remove();
      else Dimensions.removeEventListener?.('change', handler);
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.loader, { width: screenWidth, height: screenWidth / BANNER_ASPECT_RATIO }]}>
        <ActivityIndicator size="large" color="#0d99ff" />
      </View>
    );
  }

  if (!banners.length) {
    return (
      <View style={[styles.noBanner, { width: screenWidth, height: screenWidth / BANNER_ASPECT_RATIO }]}>
        <Text style={styles.noBannerText}>No Banner found</Text>
      </View>
    );
  }

  const bannerHeight = screenWidth / BANNER_ASPECT_RATIO;

  return (
    <View style={[styles.container, { width: screenWidth, height: bannerHeight }]}>
      <Swiper
        autoplay
        autoplayTimeout={3}
        showsPagination
        loop
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}
      >
        {banners.map((banner, idx) => (
          <View key={idx} style={{ width: screenWidth, height: bannerHeight }}>
            <Image
              source={banner}
              style={{ width: screenWidth, height: bannerHeight }}
              resizeMode="cover"
            />
          </View>
        ))}
      </Swiper>
    </View>
  );
};

export default HeroCarousel;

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
