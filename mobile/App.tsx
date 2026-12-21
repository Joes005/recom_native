import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ProductDetailScreen } from "./src/screens/ProductDetailScreen";
import { CartScreen } from "./src/screens/CartScreen";
import { AccountScreen } from "./src/screens/AccountScreen";
import { COLORS } from "./src/theme/colors";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function ShopStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.secondary },
        headerTintColor: "#FFFFFF",
      }}
    >
      <Stack.Screen name="MarketplaceHome" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: "Product Details" }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              tabBarActiveTintColor: COLORS.primary,
              tabBarInactiveTintColor: COLORS.textMuted,
              headerStyle: { backgroundColor: COLORS.secondary },
              headerTintColor: "#FFFFFF",
            }}
          >
            <Tab.Screen name="ShopTab" component={ShopStack} options={{ title: "Shop", headerShown: false }} />
            <Tab.Screen name="CartTab" component={CartScreen} options={{ title: "Cart" }} />
            <Tab.Screen name="AccountTab" component={AccountScreen} options={{ title: "Account" }} />
          </Tab.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
