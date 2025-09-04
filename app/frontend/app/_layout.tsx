import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2C3E50',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          title: 'Sistema de Orçamentos',
          headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="company" 
        options={{ title: 'Dados da Empresa' }} 
      />
      <Stack.Screen 
        name="clients/index" 
        options={{ title: 'Clientes' }} 
      />
      <Stack.Screen 
        name="clients/new" 
        options={{ title: 'Novo Cliente' }} 
      />
      <Stack.Screen 
        name="clients/[id]" 
        options={{ title: 'Editar Cliente' }} 
      />
      <Stack.Screen 
        name="services/index" 
        options={{ title: 'Serviços' }} 
      />
      <Stack.Screen 
        name="services/new" 
        options={{ title: 'Novo Serviço' }} 
      />
      <Stack.Screen 
        name="services/[id]" 
        options={{ title: 'Editar Serviço' }} 
      />
      <Stack.Screen 
        name="quotations/index" 
        options={{ title: 'Orçamentos' }} 
      />
      <Stack.Screen 
        name="quotations/new" 
        options={{ title: 'Novo Orçamento' }} 
      />
      <Stack.Screen 
        name="quotations/[id]" 
        options={{ title: 'Detalhes do Orçamento' }} 
      />
    </Stack>
  );
}