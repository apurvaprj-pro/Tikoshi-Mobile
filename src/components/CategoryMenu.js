import React, { useMemo } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native'
import { useNavigation } from '@react-navigation/native' // 👈 import hook

// ✅ Placeholder icons mapped to Meesho category names
const categoryIcons = {
  'All Categories': 'https://placehold.in/64x64/000000/FFF?text=🌐',
  "Women's Ethnic Wear": require('../../assets/category-icons/women_ethnic_wear.png'),
  "Men's Apparel": require('../../assets/category-icons/men_apparel.png'),
  "Kids Apparel": require('../../assets/category-icons/kid_apparel.png'),
  "Jewelry & Accessories": require('../../assets/category-icons/jewelry_&_accessories.png'),
  'Beauty & Personal Care': require('../../assets/category-icons/beauty_&_personalCare.png'),
  'Electronics & Accessories': require('../../assets/category-icons/electronics.png'),
  'Home & Kitchen': require("../../assets/category-icons/home_&_kitchen.png"),
  'Home Decor': require('../../assets/category-icons/home_decor.png'),
  'Footwear': require('../../assets/category-icons/footwear.png'),
  Default: 'https://placehold.in/64x64/D3D3D3/000?text=?',
}

// ✅ Single category item (icon + name)
const CategoryItem = ({ cat }) => {
  const navigation = useNavigation()
  const icon = categoryIcons[cat.categoryName] || categoryIcons.Default

  const handlePress = () => {
    if (cat.categoryName === 'All Categories') {
      navigation.navigate('Categories') // 👈 navigate to Categories screen
    } else {
      console.log(cat.categoryName)
      // or later: navigation.navigate('SubCategory', { category: cat.categoryName })
    }
  }

  return (
    <TouchableOpacity style={styles.categoryItem} onPress={handlePress}>
      {typeof icon === 'string' ? (
        <Image source={{ uri: icon }} style={styles.icon} />
      ) : (
        <Image source={icon} style={styles.icon} />
      )}
      <Text style={styles.categoryText} numberOfLines={2}>
        {cat.categoryName}
      </Text>
    </TouchableOpacity>
  )
}

// ✅ Horizontal category menu
const CategoryMenu = () => {
  const sampleMenuData = {
    0: { categoryName: 'All Categories' },
    1: { categoryName: "Women's Ethnic Wear" },
    2: { categoryName: "Men's Apparel" },
    3: { categoryName: 'Kids Apparel' },
    4: { categoryName: 'Jewelry & Accessories' },
    5: { categoryName: 'Beauty & Personal Care' },
    6: { categoryName: 'Electronics & Accessories' },
    7: { categoryName: 'Home & Kitchen' },
    8: { categoryName: 'Home Decor' },
    9: { categoryName: 'Footwear' },
  }

  const categoriesEntries = useMemo(() => Object.entries(sampleMenuData), [])

  return (
    <View style={styles.container}>
      <FlatList
        data={categoriesEntries}
        keyExtractor={(item) => item[0]}
        renderItem={({ item }) => {
          const [, cat] = item
          return <CategoryItem cat={cat} />
        }}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      />
    </View>
  )
}

export default CategoryMenu

// ✅ Styles
const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  categoriesContainer: {
    paddingHorizontal: 10,
  },
  categoryItem: {
    width: 90,
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    width: 75,
    height: 100,
    borderRadius: 35,
    marginBottom: 6,
    backgroundColor: '#f3f4f6',
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
    textAlign: 'center',
  },
})
