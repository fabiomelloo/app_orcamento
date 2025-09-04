import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface ServiceForm {
  name: string;
  description: string;
  default_price: string;
  type: string;
}

export default function NewServiceScreen() {
  const router = useRouter();
  const [service, setService] = useState<ServiceForm>({
    name: '',
    description: '',
    default_price: '',
    type: 'cacamba',
  });
  const [saving, setSaving] = useState(false);

  const saveService = async () => {
    if (!service.name || !service.default_price) {
      Alert.alert('Erro', 'Nome e preço são obrigatórios');
      return;
    }

    const price = parseFloat(service.default_price.replace(',', '.'));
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

      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });

      if (response.ok) {
        Alert.alert('Sucesso', 'Serviço cadastrado com sucesso!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        throw new Error('Erro ao cadastrar serviço');
      }
    } catch (error) {
      console.error('Error saving service:', error);
      Alert.alert('Erro', 'Erro ao cadastrar serviço');
    } finally {
      setSaving(false);
    }
  };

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
                value={service.description}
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
                value={service.default_price}
                onChangeText={(text) => setService({ ...service, default_price: text })}
                keyboardType="numeric"
              />
            </View>

            {/* Predefined Service Examples */}
            <View style={styles.examplesContainer}>
              <Text style={styles.examplesTitle}>Exemplos de Serviços:</Text>
              
              <TouchableOpacity
                style={styles.exampleItem}
                onPress={() => setService({
                  name: 'Aluguel de Caçamba 5m³',
                  description: 'Permanência da caçamba: até 5 dias úteis',
                  default_price: '300,00',
                  type: 'cacamba'
                })}
              >
                <View style={styles.exampleHeader}>
                  <Ionicons name="cube-outline" size={20} color="#FF9800" />
                  <Text style={styles.exampleName}>Caçamba 5m³ - R$ 300,00</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.exampleItem}
                onPress={() => setService({
                  name: 'Guincho veículo até 10 km',
                  description: 'Atendimento em até 40 minutos após solicitação',
                  default_price: '150,00',
                  type: 'guincho'
                })}
              >
                <View style={styles.exampleHeader}>
                  <Ionicons name="car-outline" size={20} color="#2196F3" />
                  <Text style={styles.exampleName}>Guincho até 10km - R$ 150,00</Text>
                </View>
              </TouchableOpacity>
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
  examplesContainer: {
    marginTop: 10,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  examplesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 12,
  },
  exampleItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  exampleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exampleName: {
    fontSize: 14,
    color: '#2C3E50',
    marginLeft: 12,
    fontWeight: '500',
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