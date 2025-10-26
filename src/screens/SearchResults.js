import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { products } from '../data/products';

// Simple Levenshtein distance
const levenshtein = (a = '', b = '') => {
  const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(null));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
};

// Compute fuzzy relevance score
const getFuzzyScore = (text, query) => {
  if (!text) return 0;
  const words = query.toLowerCase().split(/\s+/);
  let score = 0;
  words.forEach(word => {
    const textWords = text.toLowerCase().split(/\s+/);
    textWords.forEach(tWord => {
      if (tWord.startsWith(word)) score += 3;
      else if (tWord.includes(word)) score += 2;
      else {
        const dist = levenshtein(word, tWord);
        if (dist <= 2) score += 1;
      }
    });
  });
  return score;
};

const SearchResults = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { query } = route.params;
  const [sortBy, setSortBy] = useState("relevance");

  const results = useMemo(() => {
    if (!query) return [];
    let list = products
      .map(product => {
        const nameScore = getFuzzyScore(product.name, query);
        const descScore = getFuzzyScore(product.description, query);
        const brandScore = getFuzzyScore(product.brand, query);
        const categoryScore = getFuzzyScore(product.category, query);

        const totalScore = nameScore * 3 + brandScore * 2 + descScore + categoryScore;
        return { ...product, relevance: totalScore };
      })
      .filter(p => p.relevance > 0);

    if (sortBy === "price-low") {
      list = list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      list = list.sort((a, b) => b.price - a.price);
    } else {
      list = list.sort((a, b) => b.relevance - a.relevance);
    }

    return list;
  }, [query, sortBy]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetails', { product: item })}
    >
      {/* Use first image from array */}
      <Image source={{ uri: item.images[0] }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>₹{item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Results for "{query}"</Text>
      </View>

      {/* Filter / Sort bar */}
      <View style={styles.filterBar}>
        <Text style={styles.filterLabel}>Sort:</Text>

        <TouchableOpacity
          style={[styles.filterChip, sortBy === "relevance" && styles.filterChipActive]}
          onPress={() => setSortBy("relevance")}
        >
          <Text style={[styles.filterText, sortBy === "relevance" && styles.filterTextActive]}>
            Relevance
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, sortBy === "price-low" && styles.filterChipActive]}
          onPress={() => setSortBy("price-low")}
        >
          <Text style={[styles.filterText, sortBy === "price-low" && styles.filterTextActive]}>
            Price: Low → High
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, sortBy === "price-high" && styles.filterChipActive]}
          onPress={() => setSortBy("price-high")}
        >
          <Text style={[styles.filterText, sortBy === "price-high" && styles.filterTextActive]}>
            Price: High → Low
          </Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {results.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="search-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>No products found</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          numColumns={2}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default SearchResults;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111' },

  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
    color: '#333'
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 8,
    backgroundColor: '#f9f9f9',
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    color: '#333'
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600'
  },
  list: { padding: 10 },
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  image: {
    width: '100%',
    height: 150,
    resizeMode: 'contain', // ✅ keep aspect ratio, no crop
    backgroundColor: '#f9f9f9' // optional, nice padding background
  },
  info: { padding: 10 },
  name: { fontSize: 15, fontWeight: '500', color: '#222', marginBottom: 6 },
  price: { fontSize: 14, fontWeight: '700', color: '#E47911' },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 15, color: '#888', marginTop: 10 },
});
