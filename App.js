import React, { useState, createContext, useContext } from "react";
import { Text as RNText } from "react-native";
import AppLoading from "expo-app-loading";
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

// Screens
import BottomTabs from "./src/navigation/BottomTabs";
import Login from "./src/screens/Login";
import Register from "./src/screens/Register";
import OrderDetails from "./src/screens/OrderDetails";
import Checkout from "./src/screens/Checkout";
import SearchResultsScreen from "./src/screens/SearchResults";
import SplashScreen from "./src/screens/SplashScreen"; // ✅ new cinematic splash

const Stack = createStackNavigator();
const AuthContext = createContext();

// ✅ Apply Inter globally to all <Text>
if (RNText.defaultProps == null) RNText.defaultProps = {};
RNText.defaultProps.style = { fontFamily: "Inter_400Regular" };

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  // ✅ Load Inter fonts
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return <AppLoading />;
  }

  return (
    <PaperProvider>
      <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn }}>
        <NavigationContainer>
          {isLoggedIn ? (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {/* Cinematic Splash first */}
              <Stack.Screen name="Splash" component={SplashScreen} />

              {/* Tabs at bottom */}
              <Stack.Screen name="MainTabs" component={BottomTabs} />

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
        </NavigationContainer>
      </AuthContext.Provider>
    </PaperProvider>
  );
};

export default App;
export const useAuth = () => useContext(AuthContext);
