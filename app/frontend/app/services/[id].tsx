import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Service {
  id: string;
  name: string;
  description?: string;
  default_price: number;
  type: string;
}

export default function EditServiceScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [service, setService] = useState<Service>({
    id: '',
    name: '',
    description: '',
    default_price: 0,
    type: 'cacamba',
  });
  const [priceText, setPriceText] = useState('0,00');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      loadService();
    }
  }, [id]);

  const loadService = async () => {
    try {
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/services/${id}`);
      if (response.ok) {
        const serviceData = await response.json();
        setService(serviceData);
        setPriceText(serviceData.default_price.toFixed(2).replace('.', ','));
      } else {
        Alert.alert('Erro', 'Serviço não encontrado');
        router.back();
      }
    } catch (error) {
      console.error('Error loading service:', error);
      Alert.alert('Erro', 'Erro ao carregar dados do serviço');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const saveService = async () => {
    if (!service.name || !priceText) {
      Alert.alert('Erro', 'Nome e preço são obrigatórios');
      return;
    }

    const price = parseFloat(priceText.replace(',', '.'));
    if (isNaN(price) || price <= 0) {
      Alert.alert('Erro', 'Preço deve ser um valor válido maior que zero');
      return;
    }

    setSaving(true);
    try {
      const serviceData = {
        name: service.name,
        description: service.description,
        default_price: price,
        type: service.type,
      };

      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/services/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });

      if (response.ok) {
        Alert.alert('Sucesso', 'Serviço atualizado com sucesso!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        throw new Error('Erro ao atualizar serviço');
      }
    } catch (error) {
      console.error('Error saving service:', error);
      Alert.alert('Erro', 'Erro ao salvar alterações');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando dados do serviço...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome do Serviço *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Aluguel de Caçamba 5m³"
                value={service.name}
                onChangeText={(text) => setService({ ...service, name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tipo de Serviço *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={service.type}
                  onValueChange={(value) => setService({ ...service, type: value })}
                  style={styles.picker}
                >
                  <Picker.Item label="Caçamba" value="cacamba" />
                  <Picker.Item label="Guincho" value="guincho" />
                  <Picker.Item label="Outro" value="outro" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="Descreva os detalhes do serviço (opcional)"
                value={service.description || ''}
                onChangeText={(text) => setService({ ...service, description: text })}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Preço Padrão (R$) *</Text>
              <TextInput
                style={styles.input}
                placeholder="0,00"
                value={priceText}
                onChangeText={setPriceText}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={saveService}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Salvar</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7F8C8D',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E1E8ED',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: '#FAFBFC',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E1E8ED',
    borderRadius: 8,
    backgroundColor: '#FAFBFC',
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 30,
    marginBottom: 30,
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#95A5A6',
    borderRadius: 12,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#BDC3C7',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});