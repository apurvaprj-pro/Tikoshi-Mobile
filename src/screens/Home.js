import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Text,
  FlatList
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native'; 
import { products } from '../data/products';
import HeroCarousel from '../components/HeroCarousel';
import OurCategories from '../components/OurCategories';
import Recommended from '../components/Recommended';

const highlightText = (text, query) => {
  if (!query) return text;
  const regex = new RegExp(`(${query.split(' ').join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <Text key={i} style={{ backgroundColor: '#ffeb3b' }}>{part}</Text>
    ) : (
      <Text key={i}>{part}</Text>
    )
  );
};

const levenshtein = (a = '', b = '') => {
  const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(null));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[a.length][b.length];
};

const getFuzzyScore = (text, query) => {
  if (!text) return 0;
  const words = query.toLowerCase().split(/\s+/);
  let score = 0;
  words.forEach(word => {
    const textWords = text.toLowerCase().split(/\s+/);
    textWords.forEach(tWord => {
      if (tWord.startsWith(word)) score += 3;
      else if (tWord.includes(word)) score += 2;
      else if (levenshtein(word, tWord) <= 2) score += 1;
    });
  });
  return score;
};

const HomeScreenContent = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const filteredSuggestions = useMemo(() => {
    if (!searchQuery) return [];
    return products
      .map(product => ({
        ...product,
        relevance: getFuzzyScore(product.name, searchQuery) * 3 + 
                   getFuzzyScore(product.brand, searchQuery) * 2 + 
                   getFuzzyScore(product.description, searchQuery)
      }))
      .filter(p => p.relevance > 0)
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 5);
  }, [searchQuery]);

  const handleSearch = (query) => {
    if (!query.trim()) return;
    navigation.navigate('SearchResults', { query });
  };

  return (
    <View style={styles.container}>
      {/* Fixed Search Area */}
      <View style={[styles.searchContainer, { paddingTop: insets.top + 8 }]}>
        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={() => handleSearch(searchQuery)}
          />
          <TouchableOpacity onPress={() => handleSearch(searchQuery)} style={styles.searchButton}>
            <Icon name="search-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {filteredSuggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <FlatList
              data={filteredSuggestions}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => handleSearch(item.name)}
                >
                  <Text style={styles.suggestionText}>
                    {highlightText(item.name, searchQuery)}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>

      {/* FIX: No ScrollView here. 
          We pass the components into Recommended as a prop named "HeaderContent".
      */}
      <Recommended 
        HeaderContent={
          <View>
            <HeroCarousel />
            <OurCategories />
          </View>
        } 
      />
    </View>
  );
};

const HomeScreen = () => (
  <SafeAreaProvider>
    <HomeScreenContent />
  </SafeAreaProvider>
);

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  searchContainer: { paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#f5f5f5', zIndex: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    height: 42,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  searchInput: { flex: 1, fontSize: 14, paddingLeft: 15, color: '#000', height: '100%' },
  searchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 4,
    elevation: 5,
    position: 'absolute',
    top: '100%',
    left: 16,
    right: 16,
  },
  suggestionItem: { paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  suggestionText: { fontSize: 14, color: '#333' },
});