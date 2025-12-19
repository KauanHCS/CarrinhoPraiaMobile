import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import VendaRapidaScreen from './src/screens/VendaRapidaScreen';
import ProdutosScreen from './src/screens/ProdutosScreen';
import EstoqueScreen from './src/screens/EstoqueScreen';
import FiadoScreen from './src/screens/FiadoScreen';
import RelatoriosScreen from './src/screens/RelatoriosScreen';
import PerfilScreen from './src/screens/PerfilScreen';

// Context
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator para usuários autenticados
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'speedometer' : 'speedometer-outline';
          } else if (route.name === 'VendaRapida') {
            iconName = focused ? 'flash' : 'flash-outline';
          } else if (route.name === 'Produtos') {
            iconName = focused ? 'cube' : 'cube-outline';
          } else if (route.name === 'Estoque') {
            iconName = focused ? 'archive' : 'archive-outline';
          } else if (route.name === 'Fiado') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'Relatorios') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0066cc',
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: '#0066cc',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="VendaRapida" 
        component={VendaRapidaScreen}
        options={{ title: 'Venda Rápida' }}
      />
      <Tab.Screen 
        name="Produtos" 
        component={ProdutosScreen}
        options={{ title: 'Produtos' }}
      />
      <Tab.Screen 
        name="Estoque" 
        component={EstoqueScreen}
        options={{ title: 'Estoque' }}
      />
      <Tab.Screen 
        name="Fiado" 
        component={FiadoScreen}
        options={{ title: 'Fiado' }}
      />
      <Tab.Screen 
        name="Relatorios" 
        component={RelatoriosScreen}
        options={{ title: 'Relatórios' }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={PerfilScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

// Stack Navigator principal
function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Ou um componente de loading
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}


