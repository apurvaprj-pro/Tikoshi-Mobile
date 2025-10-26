import React, { useState, createContext, useContext, useCallback, useEffect } from "react";
import { Text as RNText, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { Provider as PaperProvider } from "react-native-paper";
import * as SplashScreen from "expo-splash-screen";

// Screens
import BottomTabs from "./src/navigation/BottomTabs";
import Login from "./src/screens/Login";
import Register from "./src/screens/Register";
import OrderDetails from "./src/screens/OrderDetails";
import Checkout from "./src/screens/Checkout";
import SearchResultsScreen from "./src/screens/SearchResults";
import SplashScreenScreen from "./src/screens/SplashScreen"; 
import ProductDetails from "./src/screens/ProductDetails";

const Stack = createStackNavigator();
const AuthContext = createContext();

// ✅ Apply Inter globally to all <Text>
if (RNText.defaultProps == null) RNText.defaultProps = {};
RNText.defaultProps.style = { fontFamily: "Inter_400Regular" };

// ✅ Prevent splash auto-hide until fonts/assets are ready
SplashScreen.preventAutoHideAsync();

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [appIsReady, setAppIsReady] = useState(false);

  // ✅ Load Inter fonts
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      setAppIsReady(true);
    }
  }, [fontsLoaded]);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null; // keep splash visible
  }

  return (
    <PaperProvider>
      <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn }}>
        <NavigationContainer>
          <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
            {isLoggedIn ? (
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                {/* Cinematic Splash first */}
                <Stack.Screen name="Splash" component={SplashScreenScreen} />

                {/* Tabs at bottom */}
                <Stack.Screen name="MainTabs" component={BottomTabs} />

                <Stack.Screen 
                  name="ProductDetails" 
                  component={ProductDetails} 
                  options={{ headerShown: true, title: "Product Details" }} 
                />

                {/* Extra screens outside tabs */}
                <Stack.Screen name="OrderDetails" component={OrderDetails} />
                <Stack.Screen name="Checkout" component={Checkout} />
                <Stack.Screen
                  name="SearchResults"
                  component={SearchResultsScreen}
                  options={{ headerShown: true, title: "Search Results" }}
                />
              </Stack.Navigator>
            ) : (
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Login" component={Login} />
                <Stack.Screen name="Register" component={Register} />
              </Stack.Navigator>
            )}
          </View>
        </NavigationContainer>
      </AuthContext.Provider>
    </PaperProvider>
  );
};

export default App;
export const useAuth = () => useContext(AuthContext);
