import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface QuotationService {
  service_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Quotation {
  id: string;
  quotation_number: string;
  company_id: string;
  client_id: string;
  client_name: string;
  services: QuotationService[];
  subtotal: number;
  validity_days: number;
  payment_method: string;
  observations?: string;
  status: string;
  created_at: string;
}

interface Company {
  name: string;
  cnpj: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  logo?: string;
}

interface Client {
  name: string;
  document: string;
  address: string;
  phone: string;
  email?: string;
}

export default function QuotationDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadQuotationDetails();
    }
  }, [id]);

  const loadQuotationDetails = async () => {
    try {
      // Load quotation
      const quotationRes = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/quotations/${id}`);
      if (!quotationRes.ok) {
        throw new Error('Quotation not found');
      }
      const quotationData = await quotationRes.json();
      setQuotation(quotationData);

      // Load company
      const companyRes = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/companies/${quotationData.company_id}`);
      if (companyRes.ok) {
        const companyData = await companyRes.json();
        setCompany(companyData);
      }

      // Load client
      const clientRes = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/clients/${quotationData.client_id}`);
      if (clientRes.ok) {
        const clientData = await clientRes.json();
        setClient(clientData);
      }
    } catch (error) {
      console.error('Error loading quotation details:', error);
      Alert.alert('Erro', 'Erro ao carregar detalhes do orçamento');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getPaymentMethodText = (method: string) => {
    const methods: { [key: string]: string } = {
      'pix': 'PIX',
      'dinheiro': 'Dinheiro',
      'cartao': 'Cartão',
      'boleto': 'Boleto',
      'pix_dinheiro': 'PIX ou Dinheiro',
    };
    return methods[method] || method;
  };

  const shareQuotation = async () => {
    if (!quotation || !company || !client) return;

    const quotationText = `
📋 ORÇAMENTO ${quotation.quotation_number}

🏢 EMPRESA:
${company.name}
CNPJ: ${company.cnpj}
${company.address}
📞 ${company.phone} | 📱 ${company.whatsapp}
📧 ${company.email}

👤 CLIENTE:
${client.name}
${client.document}
${client.address}
📞 ${client.phone}

💼 SERVIÇOS:
${quotation.services.map((service, index) => 
  `${index + 1}. ${service.service_name}
   Qtd: ${service.quantity} | Valor Unit.: ${formatPrice(service.unit_price)}
   Total: ${formatPrice(service.total_price)}`
).join('\n\n')}

💰 SUBTOTAL: ${formatPrice(quotation.subtotal)}

📅 Validade: ${quotation.validity_days} dias
💳 Pagamento: ${getPaymentMethodText(quotation.payment_method)}

${quotation.observations ? `📝 Observações:\n${quotation.observations}` : ''}

Data: ${formatDate(quotation.created_at)}
    `.trim();

    try {
      await Share.share({
        message: quotationText,
        title: `Orçamento ${quotation.quotation_number}`,
      });
    } catch (error) {
      console.error('Error sharing quotation:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando orçamento...</Text>
      </View>
    );
  }

  if (!quotation || !company || !client) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#F44336" />
        <Text style={styles.errorText}>Erro ao carregar orçamento</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.quotationNumber}>{quotation.quotation_number}</Text>
          <Text style={styles.quotationDate}>{formatDate(quotation.created_at)}</Text>
        </View>

        {/* Company Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business" size={20} color="#2C3E50" />
            <Text style={styles.sectionTitle}>EMPRESA</Text>
          </View>
          <Text style={styles.companyName}>{company.name}</Text>
          <Text style={styles.companyInfo}>CNPJ: {company.cnpj}</Text>
          <Text style={styles.companyInfo}>{company.address}</Text>
          <Text style={styles.companyInfo}>
            📞 {company.phone} | 📱 {company.whatsapp}
          </Text>
          <Text style={styles.companyInfo}>📧 {company.email}</Text>
        </View>

        {/* Client Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={20} color="#2C3E50" />
            <Text style={styles.sectionTitle}>CLIENTE</Text>
          </View>
          <Text style={styles.clientName}>{client.name}</Text>
          <Text style={styles.clientInfo}>{client.document}</Text>
          <Text style={styles.clientInfo}>{client.address}</Text>
          <Text style={styles.clientInfo}>📞 {client.phone}</Text>
          {client.email && (
            <Text style={styles.clientInfo}>📧 {client.email}</Text>
          )}
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="list" size={20} color="#2C3E50" />
            <Text style={styles.sectionTitle}>SERVIÇOS</Text>
          </View>
          
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 2 }]}>Serviço</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'center' }]}>Qtd</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'right' }]}>Unit.</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'right' }]}>Total</Text>
          </View>

          {quotation.services.map((service, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 2 }]}>{service.service_name}</Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                {service.quantity}
              </Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: 'right' }]}>
                {formatPrice(service.unit_price)}
              </Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: 'right' }]}>
                {formatPrice(service.total_price)}
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>SUBTOTAL:</Text>
            <Text style={styles.totalValue}>{formatPrice(quotation.subtotal)}</Text>
          </View>
        </View>

        {/* Conditions Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text" size={20} color="#2C3E50" />
            <Text style={styles.sectionTitle}>CONDIÇÕES</Text>
          </View>
          <Text style={styles.conditionText}>
            📅 Validade do orçamento: {quotation.validity_days} dias
          </Text>
          <Text style={styles.conditionText}>
            💳 Forma de pagamento: {getPaymentMethodText(quotation.payment_method)}
          </Text>
          {quotation.observations && (
            <>
              <Text style={[styles.conditionText, { marginTop: 12, fontWeight: '600' }]}>
                📝 Observações:
              </Text>
              <Text style={styles.observationsText}>{quotation.observations}</Text>
            </>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Data: {formatDate(quotation.created_at)}</Text>
          <View style={styles.signatureArea}>
            <Text style={styles.signatureText}>Assinatura: ________________________</Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.shareButton} onPress={shareQuotation}>
          <Ionicons name="share-outline" size={20} color="#FFFFFF" />
          <Text style={styles.shareButtonText}>Compartilhar</Text>
        </TouchableOpacity>
      </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    color: '#F44336',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    backgroundColor: '#2C3E50',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  quotationNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  quotationDate: {
    fontSize: 14,
    color: '#BDC3C7',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8ED',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginLeft: 8,
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  companyInfo: {
    fontSize: 14,
    color: '#34495E',
    marginBottom: 4,
    lineHeight: 20,
  },
  clientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  clientInfo: {
    fontSize: 14,
    color: '#34495E',
    marginBottom: 4,
    lineHeight: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#2C3E50',
    marginBottom: 8,
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8ED',
  },
  tableCell: {
    fontSize: 14,
    color: '#34495E',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#2C3E50',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  conditionText: {
    fontSize: 14,
    color: '#34495E',
    marginBottom: 8,
    lineHeight: 20,
  },
  observationsText: {
    fontSize: 14,
    color: '#34495E',
    marginTop: 4,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    marginBottom: 100,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  footerText: {
    fontSize: 14,
    color: '#34495E',
    marginBottom: 20,
  },
  signatureArea: {
    paddingTop: 20,
  },
  signatureText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  shareButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});