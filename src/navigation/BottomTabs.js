import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import Home from '../screens/Home'
import Orders from '../screens/Orders'
import Wishlist from '../screens/Wishlist'
import Cart from '../screens/Cart'
import AllCategories from "../screens/AllCategories"


const Tab = createBottomTabNavigator()

const BottomTabs = () => {
  const insets = useSafeAreaInsets()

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
          height: 55 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 6,
        },
        tabBarIcon: ({ color }) => {
          let iconName = 'ellipse'

          if (route.name === 'Home') iconName = 'home-outline'
          else if (route.name === 'Categories') iconName = 'grid-outline'
          else if (route.name === 'Orders') iconName = 'receipt-outline'
          else if (route.name === 'Wishlist') iconName = 'heart-outline'
          else if (route.name === 'Cart') iconName = 'cart-outline'

          return <Ionicons name={iconName} size={22} color={color} />
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Categories" component={AllCategories} />
      <Tab.Screen name="Orders" component={Orders} />
      <Tab.Screen name="Wishlist" component={Wishlist} />
      <Tab.Screen name="Cart" component={Cart} />
    </Tab.Navigator>
  )
}

export default BottomTabs
