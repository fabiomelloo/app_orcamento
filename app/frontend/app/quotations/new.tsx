import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Company {
  id: string;
  name: string;
}

interface Client {
  id: string;
  name: string;
  document: string;
}

interface Service {
  id: string;
  name: string;
  default_price: number;
  type: string;
}

interface QuotationService {
  service_id: string;
  service_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export default function NewQuotationScreen() {
  const router = useRouter();
  
  // Data states
  const [companies, setCompanies] = useState<Company[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  
  // Form states
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [quotationServices, setQuotationServices] = useState<QuotationService[]>([]);
  const [validityDays, setValidityDays] = useState('7');
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [observations, setObservations] = useState('');
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [companiesRes, clientsRes, servicesRes] = await Promise.all([
        fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/companies`),
        fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/clients`),
        fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/services`),
      ]);

      const [companiesData, clientsData, servicesData] = await Promise.all([
        companiesRes.json(),
        clientsRes.json(),
        servicesRes.json(),
      ]);

      setCompanies(companiesData);
      setClients(clientsData);
      setServices(servicesData);

      // Auto-select first company if available
      if (companiesData.length > 0) {
        setSelectedCompany(companiesData[0]._id);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      Alert.alert('Erro', 'Erro ao carregar dados iniciais');
    } finally {
      setLoading(false);
    }
  };

  const addService = () => {
    if (services.length === 0) {
      Alert.alert('Aviso', 'Nenhum serviço disponível. Cadastre serviços primeiro.');
      return;
    }

    const newService: QuotationService = {
      service_id: services[0].id,
      service_name: services[0].name,
      quantity: 1,
      unit_price: services[0].default_price,
      total_price: services[0].default_price,
    };

    setQuotationServices([...quotationServices, newService]);
  };

  const updateService = (index: number, field: keyof QuotationService, value: any) => {
    const updatedServices = [...quotationServices];
    updatedServices[index] = { ...updatedServices[index], [field]: value };

    // Update total price when quantity or unit price changes
    if (field === 'quantity' || field === 'unit_price') {
      updatedServices[index].total_price = 
        updatedServices[index].quantity * updatedServices[index].unit_price;
    }

    // Update service name and price when service_id changes
    if (field === 'service_id') {
      const selectedService = services.find(s => s.id === value);
      if (selectedService) {
        updatedServices[index].service_name = selectedService.name;
        updatedServices[index].unit_price = selectedService.default_price;
        updatedServices[index].total_price = 
          updatedServices[index].quantity * selectedService.default_price;
      }
    }

    setQuotationServices(updatedServices);
  };

  const removeService = (index: number) => {
    const updatedServices = quotationServices.filter((_, i) => i !== index);
    setQuotationServices(updatedServices);
  };

  const calculateSubtotal = () => {
    return quotationServices.reduce((sum, service) => sum + service.total_price, 0);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const createQuotation = async () => {
    if (!selectedCompany) {
      Alert.alert('Erro', 'Selecione uma empresa');
      return;
    }

    if (!selectedClient) {
      Alert.alert('Erro', 'Selecione um cliente');
      return;
    }

    if (quotationServices.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um serviço');
      return;
    }

    setSaving(true);
    try {
      const quotationData = {
        company_id: selectedCompany,
        client_id: selectedClient,
        services: quotationServices,
        validity_days: parseInt(validityDays),
        payment_method: paymentMethod,
        observations: observations,
      };

      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/quotations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quotationData),
      });

      if (response.ok) {
        const createdQuotation = await response.json();
        Alert.alert(
          'Sucesso', 
          `Orçamento ${createdQuotation.quotation_number} criado com sucesso!`,
          [
            { text: 'OK', onPress: () => router.back() }
          ]
        );
      } else {
        throw new Error('Erro ao criar orçamento');
      }
    } catch (error) {
      console.error('Error creating quotation:', error);
      Alert.alert('Erro', 'Erro ao criar orçamento');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  if (companies.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="business-outline" size={64} color="#BDC3C7" />
        <Text style={styles.emptyText}>Configure sua empresa primeiro</Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => router.push('/company')}
        >
          <Text style={styles.emptyButtonText}>Configurar Empresa</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (clients.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="people-outline" size={64} color="#BDC3C7" />
        <Text style={styles.emptyText}>Cadastre um cliente primeiro</Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => router.push('/clients/new')}
        >
          <Text style={styles.emptyButtonText}>Cadastrar Cliente</Text>
        </TouchableOpacity>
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
          {/* Client Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cliente</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedClient}
                onValueChange={setSelectedClient}
                style={styles.picker}
              >
                <Picker.Item label="Selecione um cliente" value="" />
                {clients.map((client) => (
                  <Picker.Item
                    key={client.id}
                    label={`${client.name} (${client.document})`}
                    value={client.id}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Services Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Serviços</Text>
              <TouchableOpacity style={styles.addButton} onPress={addService}>
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {quotationServices.map((service, index) => (
              <View key={index} style={styles.serviceItem}>
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceTitle}>Serviço {index + 1}</Text>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeService(index)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#F44336" />
                  </TouchableOpacity>
                </View>

                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={service.service_id}
                    onValueChange={(value) => updateService(index, 'service_id', value)}
                    style={styles.picker}
                  >
                    {services.map((s) => (
                      <Picker.Item key={s.id} label={s.name} value={s.id} />
                    ))}
                  </Picker>
                </View>

                <View style={styles.serviceRow}>
                  <View style={styles.serviceField}>
                    <Text style={styles.fieldLabel}>Quantidade</Text>
                    <TextInput
                      style={styles.input}
                      value={service.quantity.toString()}
                      onChangeText={(text) => updateService(index, 'quantity', parseInt(text) || 1)}
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={styles.serviceField}>
                    <Text style={styles.fieldLabel}>Preço Unitário</Text>
                    <TextInput
                      style={styles.input}
                      value={service.unit_price.toFixed(2).replace('.', ',')}
                      onChangeText={(text) => updateService(index, 'unit_price', parseFloat(text.replace(',', '.')) || 0)}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.serviceTotalContainer}>
                  <Text style={styles.serviceTotalLabel}>Total:</Text>
                  <Text style={styles.serviceTotalValue}>
                    {formatPrice(service.total_price)}
                  </Text>
                </View>
              </View>
            ))}

            {quotationServices.length === 0 && (
              <View style={styles.emptyServices}>
                <Text style={styles.emptyServicesText}>
                  Nenhum serviço adicionado
                </Text>
              </View>
            )}
          </View>

          {/* Quotation Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detalhes do Orçamento</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Validade (dias)</Text>
              <TextInput
                style={styles.input}
                value={validityDays}
                onChangeText={setValidityDays}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Forma de Pagamento</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={paymentMethod}
                  onValueChange={setPaymentMethod}
                  style={styles.picker}
                >
                  <Picker.Item label="PIX" value="pix" />
                  <Picker.Item label="Dinheiro" value="dinheiro" />
                  <Picker.Item label="Cartão" value="cartao" />
                  <Picker.Item label="Boleto" value="boleto" />
                  <Picker.Item label="PIX ou Dinheiro" value="pix_dinheiro" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Observações</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="Observações adicionais (opcional)"
                value={observations}
                onChangeText={setObservations}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Subtotal */}
          {quotationServices.length > 0 && (
            <View style={styles.subtotalContainer}>
              <Text style={styles.subtotalLabel}>Subtotal:</Text>
              <Text style={styles.subtotalValue}>
                {formatPrice(calculateSubtotal())}
              </Text>
            </View>
          )}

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
              onPress={createQuotation}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="document-text-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Criar Orçamento</Text>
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
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7F8C8D',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#7F8C8D',
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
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
  serviceItem: {
    borderWidth: 1,
    borderColor: '#E1E8ED',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#FAFBFC',
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  removeButton: {
    padding: 4,
  },
  serviceRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  serviceField: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  serviceTotalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E1E8ED',
  },
  serviceTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  serviceTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  emptyServices: {
    padding: 40,
    alignItems: 'center',
  },
  emptyServicesText: {
    fontSize: 14,
    color: '#7F8C8D',
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 16,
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
    height: 80,
    textAlignVertical: 'top',
  },
  subtotalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  subtotalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
  },
  subtotalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4CAF50',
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