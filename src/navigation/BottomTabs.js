import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import Home from '../screens/Home'
import Orders from '../screens/Orders'
import Wishlist from '../screens/Wishlist'
import Cart from '../screens/Cart'

const Tab = createBottomTabNavigator()

const BottomTabs = () => {
  const insets = useSafeAreaInsets() // 👈 get safe area values

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0d99ff',
        tabBarInactiveTintColor: '#777',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#ddd',
          height: 55 + insets.bottom,  // 👈 add safe area bottom
          paddingBottom: Math.max(insets.bottom, 6), // 👈 ensures clickable
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName

          if (route.name === 'Home') {
            iconName = 'home-outline'
          } else if (route.name === 'Orders') {
            iconName = 'receipt-outline'
          } else if (route.name === 'Wishlist') {
            iconName = 'heart-outline'
          } else if (route.name === 'Cart') {
            iconName = 'cart-outline'
          } else {
            iconName = 'ellipse'
          }

          return <Ionicons name={iconName} size={22} color={color} />
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Orders" component={Orders} />
      <Tab.Screen name="Wishlist" component={Wishlist} />
      <Tab.Screen name="Cart" component={Cart} />
    </Tab.Navigator>
  )
}

export default BottomTabs
