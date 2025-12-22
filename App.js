import React, { useCallback, useContext } from "react";
import { View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { Provider as PaperProvider } from "react-native-paper";
import * as SplashScreen from "expo-splash-screen";

// Import Auth Provider and Context
import { AuthProvider, AuthContext } from "./src/context/AuthContext";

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
SplashScreen.preventAutoHideAsync();

const RootNavigation = () => {
  const { isLoggedIn, isLoading } = useContext(AuthContext);

  const onLayoutRootView = useCallback(async () => {
    if (!isLoading) {
      await SplashScreen.hideAsync();
    }
  }, [isLoading]);

  if (isLoading) return null;

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <NavigationContainer>
        {isLoggedIn ? (
          /* Logged In Stack */
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Splash" component={SplashScreenScreen} />
            <Stack.Screen name="MainTabs" component={BottomTabs} />
            <Stack.Screen name="ProductDetails" component={ProductDetails} />
            <Stack.Screen name="OrderDetails" component={OrderDetails} />
            <Stack.Screen name="Checkout" component={Checkout} />
            <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
          </Stack.Navigator>
        ) : (
          /* Auth Stack - Redirects to Register first */
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen 
              name="Register" 
              component={Register} 
              options={{ title: 'Create Account' }}
            />
            <Stack.Screen 
              name="Login" 
              component={Login} 
              options={{ title: 'Login' }}
            />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </View>
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  if (!fontsLoaded) return null;

  return (
    <PaperProvider>
      <AuthProvider>
        <RootNavigation />
      </AuthProvider>
    </PaperProvider>
  );
}