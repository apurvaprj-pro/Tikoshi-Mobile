import React, { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";

export default function SplashScreen({ navigation }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (containerRef.current) {
        // play zoomIn (camera zoom effect) before navigating
        containerRef.current
          .zoomIn(800) // grow like camera zoom
          .then(() => navigation.replace("MainTabs"));
      }
    }, 2200); // wait for texts to finish

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <Animatable.View ref={containerRef} style={{ flex: 1 }}>
      <LinearGradient colors={["#0d99ff", "#005fcb"]} style={styles.container}>
        {/* Welcome text */}
        <Animatable.Text
          animation="fadeInDown"
          duration={1200}
          style={styles.title}
        >
          Welcome to
        </Animatable.Text>

        {/* Brand name */}
        <Animatable.Text
          animation="fadeInUp"
          duration={1400}
          delay={300}
          style={styles.brand}
        >
          Tikoshi
        </Animatable.Text>

        {/* Tagline */}
        <Animatable.Text
          animation="fadeInUp"
          duration={1200}
          delay={1200}
          style={styles.tagline}
        >
          Shop smart, live better ✨
        </Animatable.Text>
      </LinearGradient>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "500",
    marginBottom: 6,
    opacity: 0.9,
  },
  brand: {
    fontSize: 48,
    color: "#fff",
    fontWeight: "900",
    letterSpacing: 3,
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
  },
  tagline: {
    fontSize: 16,
    color: "#e6f3ff",
    marginTop: 12,
    fontWeight: "400",
    letterSpacing: 1,
  },
});
