// src/screens/ProductDetails.js
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from "react-native";

const { width } = Dimensions.get("window");

const ProductDetails = ({ route }) => {
  const { product } = route.params;
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f9f9f9" }}>
      {/* Image Carousel */}
      <FlatList
        data={product.images}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(index);
        }}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={{ width, height: 320 }}
            resizeMode="cover"
          />
        )}
      />

      {/* Pagination Dots */}
      <View
        style={{ flexDirection: "row", justifyContent: "center", marginTop: 10 }}
      >
        {product.images.map((_, i) => (
          <View
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              marginHorizontal: 4,
              backgroundColor: i === activeIndex ? "#007AFF" : "#ddd",
            }}
          />
        ))}
      </View>

      {/* Product Info Card */}
      <View
        style={{
          backgroundColor: "white",
          margin: 16,
          padding: 16,
          borderRadius: 12,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 3,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>
          {product.name}
        </Text>

        <Text
          style={{
            fontSize: 20,
            fontWeight: "600",
            color: "#E47911",
            marginBottom: 8,
          }}
        >
          ₹{product.price}
        </Text>

        <Text style={{ fontSize: 15, color: "#444", marginBottom: 6 }}>
          Brand: <Text style={{ fontWeight: "500" }}>{product.brand}</Text>
        </Text>

        <Text
          style={{
            fontSize: 15,
            fontWeight: "500",
            color: product.inStock ? "green" : "red",
            marginBottom: 12,
          }}
        >
          {product.inStock ? "✔ In Stock" : "✖ Out of Stock"}
        </Text>

        <Text style={{ fontSize: 16, lineHeight: 22, color: "#333" }}>
          {product.description}
        </Text>
      </View>

      {/* Action Button */}
      {product.inStock ? (
        <TouchableOpacity
          onPress={() => alert(`Added ${product.name} to cart 🛒`)}
          style={{
            backgroundColor: "#007AFF",
            marginHorizontal: 16,
            marginBottom: 30,
            paddingVertical: 16,
            borderRadius: 14,
            alignItems: "center",
            shadowColor: "#007AFF",
            shadowOpacity: 0.2,
            shadowRadius: 6,
            elevation: 4,
          }}
        >
          <Text style={{ color: "white", fontSize: 17, fontWeight: "600" }}>
            Add to Cart
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={{
            backgroundColor: "#bbb",
            marginHorizontal: 16,
            marginBottom: 30,
            paddingVertical: 16,
            borderRadius: 14,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 17, fontWeight: "600" }}>
            Out of Stock
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

export default ProductDetails;
