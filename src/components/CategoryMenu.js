import React, { useMemo, useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native'

// Enable LayoutAnimation on Android
if (
  Platform.OS === 'android' &&
  UIManager &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true)
}

// ✅ CategoryItem (expand/collapse)
const CategoryItem = ({ categoryID, cat }) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
  }, [open])

  const toggle = () => setOpen((s) => !s)

  return (
    <View style={styles.categoryBlock}>
      <TouchableOpacity style={styles.categoryButton} onPress={toggle}>
        <Text style={styles.categoryText}>{cat.categoryName}</Text>
        <Text style={styles.arrow}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.dropdown}>
          {Object.entries(cat.levels).map(([level1ID, level1]) => (
            <View key={level1ID} style={styles.level1Block}>
              <Text style={styles.level1Text}>{level1.categoryLevel1}</Text>

              {Object.entries(level1.level2s).map(([level2ID, level2]) => (
                <View key={level2ID} style={styles.level2Block}>
                  <Text style={styles.level2Text}>{level2.categoryLevel2}</Text>

                  {Array.isArray(level2.level3s) &&
                    level2.level3s.map((level3) => (
                      <TouchableOpacity
                        key={String(level3.level3ID)}
                        style={styles.level3Button}
                        onPress={() =>
                          console.log(
                            'Selected level 3:',
                            level3.level3ID,
                            level3.categoryLevel3
                          )
                        }
                      >
                        <Text style={styles.level3Text}>
                          {level3.categoryLevel3}
                        </Text>
                      </TouchableOpacity>
                    ))}
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

// ✅ Self-contained category menu
const CategoryMenu = () => {
  const sampleMenuData = {
    1: {
      categoryName: 'Electronics',
      levels: {
        11: {
          categoryLevel1: 'Mobiles & Accessories',
          level2s: {
            111: {
              categoryLevel2: 'Smartphones',
              level3s: [
                { level3ID: 1111, categoryLevel3: 'Android Phones' },
                { level3ID: 1112, categoryLevel3: 'iPhones' },
              ],
            },
            112: {
              categoryLevel2: 'Accessories',
              level3s: [
                { level3ID: 1121, categoryLevel3: 'Chargers' },
                { level3ID: 1122, categoryLevel3: 'Covers & Cases' },
              ],
            },
          },
        },
      },
    },
    2: {
      categoryName: 'Fashion',
      levels: {
        21: {
          categoryLevel1: 'Men',
          level2s: {
            211: {
              categoryLevel2: 'Clothing',
              level3s: [
                { level3ID: 2111, categoryLevel3: 'T-Shirts' },
                { level3ID: 2112, categoryLevel3: 'Shirts' },
              ],
            },
          },
        },
      },
    },
  }

  const categoriesEntries = useMemo(() => Object.entries(sampleMenuData), [])

  const renderCategory = ({ item }) => {
    const [categoryID, cat] = item
    return <CategoryItem categoryID={categoryID} cat={cat} />
  }

  return (
    <FlatList
      data={categoriesEntries}
      keyExtractor={(item) => String(item[0])}
      renderItem={renderCategory}
      scrollEnabled={false} // no nested scrolling
      contentContainerStyle={styles.categoriesContainer}
    />
  )
}

export default CategoryMenu

// ✅ Styles
const styles = StyleSheet.create({
  categoriesContainer: {
    paddingBottom: 7
  },
  categoryBlock: {
    marginBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  categoryText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  arrow: {
    fontSize: 16,
    color: '#6b7280',
  },
  dropdown: {
    paddingLeft: 8,
    paddingBottom: 8,
  },
  level1Block: {
    marginTop: 8,
  },
  level1Text: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  level2Block: {
    paddingLeft: 10,
    marginBottom: 6,
  },
  level2Text: {
    fontSize: 14,
    fontWeight: '500',
    color: '#444',
    marginBottom: 4,
  },
  level3Button: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  level3Text: {
    fontSize: 13,
    color: '#666',
  },
})
