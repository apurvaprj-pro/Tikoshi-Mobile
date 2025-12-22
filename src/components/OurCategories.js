import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const categories = [
  require('../../assets/category-images/1.jpg'),
  require('../../assets/category-images/2.jpg'),
  require('../../assets/category-images/3.jpg'),
  require('../../assets/category-images/4.jpg'),
  require('../../assets/category-images/5.jpg'),
  require('../../assets/category-images/6.jpg'),
  require('../../assets/category-images/7.jpg'),
  require('../../assets/category-images/8.jpg'),
  require('../../assets/category-images/9.jpg'),
  require('../../assets/category-images/10.jpg'),
  require('../../assets/category-images/11.jpg'),
  require('../../assets/category-images/12.jpg'),
  require('../../assets/category-images/13.jpg'),
  require('../../assets/category-images/14.jpg'),
  require('../../assets/category-images/15.jpg'),
  require('../../assets/category-images/16.jpg'),
  require('../../assets/category-images/17.jpg'),
  require('../../assets/category-images/18.jpg'),
];

const CategorySlider = () => {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Our Categories</Text>

      <FlatList
        data={categories}
        numColumns={2}
        key={'GRID_2'}
        scrollEnabled={false}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.column}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item}>
            <Image source={item} style={styles.image} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default CategorySlider;

const ITEM_WIDTH = width / 2;
const ITEM_HEIGHT = ITEM_WIDTH * 1.35; // 🔥 Increase height (adjust ratio as you like)

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 18,
    paddingHorizontal: 0,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  listContainer: {
    padding: 0,
  },
  column: {
    padding: 0,
    margin: 0,
  },

  // ⬇️ Increased height here
  item: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    marginBottom: 8,
  },

  // ⬇️ No cropping, full image fits
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    backgroundColor: '#fff', // keeps white space clean
  },
});
