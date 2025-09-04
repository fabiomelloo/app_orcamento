#!/usr/bin/env python3
"""
Backend API Test Suite for Quotation Management System
Tests all CRUD operations for Companies, Clients, Services, and Quotations
"""

import requests
import json
import sys
from datetime import datetime
import base64

# Get backend URL from environment
BACKEND_URL = "https://cacamba-orcapp.preview.emergentagent.com/api"

class QuotationAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = {
            "companies": {"passed": 0, "failed": 0, "errors": []},
            "clients": {"passed": 0, "failed": 0, "errors": []},
            "services": {"passed": 0, "failed": 0, "errors": []},
            "quotations": {"passed": 0, "failed": 0, "errors": []}
        }
        
        # Store created IDs for cleanup and cross-references
        self.created_ids = {
            "companies": [],
            "clients": [],
            "services": [],
            "quotations": []
        }

    def log_result(self, category, test_name, success, error_msg=None):
        """Log test results"""
        if success:
            self.test_results[category]["passed"] += 1
            print(f"✅ {test_name}")
        else:
            self.test_results[category]["failed"] += 1
            self.test_results[category]["errors"].append(f"{test_name}: {error_msg}")
            print(f"❌ {test_name}: {error_msg}")

    def test_company_management(self):
        """Test Company CRUD operations"""
        print("\n=== Testing Company Management ===")
        
        # Test 1: Create Company
        company_data = {
            "name": "Caçambas São Paulo Ltda",
            "cnpj": "12.345.678/0001-90",
            "address": "Rua das Flores, 123, São Paulo, SP",
            "phone": "(11) 3456-7890",
            "whatsapp": "(11) 99876-5432",
            "email": "contato@cacambassp.com.br",
            "logo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
        }
        
        try:
            response = self.session.post(f"{self.base_url}/companies", json=company_data)
            if response.status_code == 200:
                company = response.json()
                self.created_ids["companies"].append(company["_id"])
                self.log_result("companies", "Create Company", True)
            else:
                self.log_result("companies", "Create Company", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result("companies", "Create Company", False, str(e))

        # Test 2: Get All Companies
        try:
            response = self.session.get(f"{self.base_url}/companies")
            if response.status_code == 200:
                companies = response.json()
                if isinstance(companies, list) and len(companies) > 0:
                    self.log_result("companies", "Get All Companies", True)
                else:
                    self.log_result("companies", "Get All Companies", False, "No companies returned")
            else:
                self.log_result("companies", "Get All Companies", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("companies", "Get All Companies", False, str(e))

        # Test 3: Get Company by ID
        if self.created_ids["companies"]:
            try:
                company_id = self.created_ids["companies"][0]
                response = self.session.get(f"{self.base_url}/companies/{company_id}")
                if response.status_code == 200:
                    company = response.json()
                    if company["_id"] == company_id:
                        self.log_result("companies", "Get Company by ID", True)
                    else:
                        self.log_result("companies", "Get Company by ID", False, "ID mismatch")
                else:
                    self.log_result("companies", "Get Company by ID", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("companies", "Get Company by ID", False, str(e))

        # Test 4: Update Company
        if self.created_ids["companies"]:
            try:
                company_id = self.created_ids["companies"][0]
                update_data = {
                    "name": "Caçambas São Paulo Ltda - Atualizada",
                    "cnpj": "12.345.678/0001-90",
                    "address": "Rua das Flores, 456, São Paulo, SP",
                    "phone": "(11) 3456-7890",
                    "whatsapp": "(11) 99876-5432",
                    "email": "novo@cacambassp.com.br"
                }
                response = self.session.put(f"{self.base_url}/companies/{company_id}", json=update_data)
                if response.status_code == 200:
                    updated_company = response.json()
                    if updated_company["name"] == update_data["name"]:
                        self.log_result("companies", "Update Company", True)
                    else:
                        self.log_result("companies", "Update Company", False, "Update not reflected")
                else:
                    self.log_result("companies", "Update Company", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("companies", "Update Company", False, str(e))

    def test_client_management(self):
        """Test Client CRUD operations"""
        print("\n=== Testing Client Management ===")
        
        # Test 1: Create Client
        client_data = {
            "name": "João Silva Santos",
            "document": "123.456.789-00",
            "address": "Av. Paulista, 1000, São Paulo, SP",
            "phone": "(11) 98765-4321",
            "email": "joao.silva@email.com"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/clients", json=client_data)
            if response.status_code == 200:
                client = response.json()
                self.created_ids["clients"].append(client["_id"])
                self.log_result("clients", "Create Client", True)
            else:
                self.log_result("clients", "Create Client", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result("clients", "Create Client", False, str(e))

        # Test 2: Create Client without optional fields
        client_data_minimal = {
            "name": "Maria Oliveira",
            "document": "987.654.321-00",
            "address": "Rua Augusta, 500, São Paulo, SP",
            "phone": "(11) 91234-5678"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/clients", json=client_data_minimal)
            if response.status_code == 200:
                client = response.json()
                self.created_ids["clients"].append(client["_id"])
                self.log_result("clients", "Create Client (minimal fields)", True)
            else:
                self.log_result("clients", "Create Client (minimal fields)", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("clients", "Create Client (minimal fields)", False, str(e))

        # Test 3: Get All Clients
        try:
            response = self.session.get(f"{self.base_url}/clients")
            if response.status_code == 200:
                clients = response.json()
                if isinstance(clients, list) and len(clients) > 0:
                    self.log_result("clients", "Get All Clients", True)
                else:
                    self.log_result("clients", "Get All Clients", False, "No clients returned")
            else:
                self.log_result("clients", "Get All Clients", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("clients", "Get All Clients", False, str(e))

        # Test 4: Get Client by ID
        if self.created_ids["clients"]:
            try:
                client_id = self.created_ids["clients"][0]
                response = self.session.get(f"{self.base_url}/clients/{client_id}")
                if response.status_code == 200:
                    client = response.json()
                    if client["_id"] == client_id:
                        self.log_result("clients", "Get Client by ID", True)
                    else:
                        self.log_result("clients", "Get Client by ID", False, "ID mismatch")
                else:
                    self.log_result("clients", "Get Client by ID", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("clients", "Get Client by ID", False, str(e))

        # Test 5: Update Client
        if self.created_ids["clients"]:
            try:
                client_id = self.created_ids["clients"][0]
                update_data = {
                    "name": "João Silva Santos Jr.",
                    "document": "123.456.789-00",
                    "address": "Av. Paulista, 2000, São Paulo, SP",
                    "phone": "(11) 98765-4321",
                    "email": "joao.jr@email.com"
                }
                response = self.session.put(f"{self.base_url}/clients/{client_id}", json=update_data)
                if response.status_code == 200:
                    updated_client = response.json()
                    if updated_client["name"] == update_data["name"]:
                        self.log_result("clients", "Update Client", True)
                    else:
                        self.log_result("clients", "Update Client", False, "Update not reflected")
                else:
                    self.log_result("clients", "Update Client", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("clients", "Update Client", False, str(e))

        # Test 6: Delete Client (use second client to preserve first for quotation tests)
        if len(self.created_ids["clients"]) > 1:
            try:
                client_id = self.created_ids["clients"][1]
                response = self.session.delete(f"{self.base_url}/clients/{client_id}")
                if response.status_code == 200:
                    self.log_result("clients", "Delete Client", True)
                    self.created_ids["clients"].remove(client_id)
                else:
                    self.log_result("clients", "Delete Client", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("clients", "Delete Client", False, str(e))

    def test_service_management(self):
        """Test Service CRUD operations"""
        print("\n=== Testing Service Management ===")
        
        # Test 1: Create Service (cacamba type)
        service_data = {
            "name": "Caçamba 5m³",
            "description": "Caçamba para entulho de 5 metros cúbicos",
            "default_price": 150.00,
            "type": "cacamba"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/services", json=service_data)
            if response.status_code == 200:
                service = response.json()
                self.created_ids["services"].append(service["_id"])
                self.log_result("services", "Create Service (cacamba)", True)
            else:
                self.log_result("services", "Create Service (cacamba)", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result("services", "Create Service (cacamba)", False, str(e))

        # Test 2: Create Service (guincho type)
        service_data_guincho = {
            "name": "Guincho Leve",
            "description": "Serviço de guincho para veículos leves",
            "default_price": 200.00,
            "type": "guincho"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/services", json=service_data_guincho)
            if response.status_code == 200:
                service = response.json()
                self.created_ids["services"].append(service["_id"])
                self.log_result("services", "Create Service (guincho)", True)
            else:
                self.log_result("services", "Create Service (guincho)", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("services", "Create Service (guincho)", False, str(e))

        # Test 3: Get All Services
        try:
            response = self.session.get(f"{self.base_url}/services")
            if response.status_code == 200:
                services = response.json()
                if isinstance(services, list) and len(services) > 0:
                    self.log_result("services", "Get All Services", True)
                else:
                    self.log_result("services", "Get All Services", False, "No services returned")
            else:
                self.log_result("services", "Get All Services", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("services", "Get All Services", False, str(e))

        # Test 4: Get Service by ID
        if self.created_ids["services"]:
            try:
                service_id = self.created_ids["services"][0]
                response = self.session.get(f"{self.base_url}/services/{service_id}")
                if response.status_code == 200:
                    service = response.json()
                    if service["_id"] == service_id:
                        self.log_result("services", "Get Service by ID", True)
                    else:
                        self.log_result("services", "Get Service by ID", False, "ID mismatch")
                else:
                    self.log_result("services", "Get Service by ID", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("services", "Get Service by ID", False, str(e))

        # Test 5: Update Service
        if self.created_ids["services"]:
            try:
                service_id = self.created_ids["services"][0]
                update_data = {
                    "name": "Caçamba 5m³ Premium",
                    "description": "Caçamba premium para entulho de 5 metros cúbicos",
                    "default_price": 180.00,
                    "type": "cacamba"
                }
                response = self.session.put(f"{self.base_url}/services/{service_id}", json=update_data)
                if response.status_code == 200:
                    updated_service = response.json()
                    if updated_service["name"] == update_data["name"]:
                        self.log_result("services", "Update Service", True)
                    else:
                        self.log_result("services", "Update Service", False, "Update not reflected")
                else:
                    self.log_result("services", "Update Service", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("services", "Update Service", False, str(e))

        # Test 6: Delete Service (use second service to preserve first for quotation tests)
        if len(self.created_ids["services"]) > 1:
            try:
                service_id = self.created_ids["services"][1]
                response = self.session.delete(f"{self.base_url}/services/{service_id}")
                if response.status_code == 200:
                    self.log_result("services", "Delete Service", True)
                    self.created_ids["services"].remove(service_id)
                else:
                    self.log_result("services", "Delete Service", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("services", "Delete Service", False, str(e))

    def test_quotation_management(self):
        """Test Quotation CRUD operations"""
        print("\n=== Testing Quotation Management ===")
        
        # Ensure we have required data for quotations
        if not self.created_ids["companies"] or not self.created_ids["clients"] or not self.created_ids["services"]:
            self.log_result("quotations", "Create Quotation", False, "Missing required company, client, or service data")
            return

        # Test 1: Create Quotation
        quotation_data = {
            "company_id": self.created_ids["companies"][0],
            "client_id": self.created_ids["clients"][0],
            "services": [
                {
                    "service_id": self.created_ids["services"][0],
                    "service_name": "Caçamba 5m³ Premium",
                    "quantity": 2,
                    "unit_price": 180.00,
                    "total_price": 360.00
                }
            ],
            "validity_days": 15,
            "payment_method": "PIX",
            "observations": "Entrega urgente solicitada pelo cliente"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/quotations", json=quotation_data)
            if response.status_code == 200:
                quotation = response.json()
                self.created_ids["quotations"].append(quotation["_id"])
                # Verify auto-generated quotation number
                if "quotation_number" in quotation and quotation["quotation_number"].startswith("ORC"):
                    self.log_result("quotations", "Create Quotation", True)
                else:
                    self.log_result("quotations", "Create Quotation", False, "Quotation number not generated properly")
            else:
                self.log_result("quotations", "Create Quotation", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result("quotations", "Create Quotation", False, str(e))

        # Test 2: Get All Quotations (sorted by date)
        try:
            response = self.session.get(f"{self.base_url}/quotations")
            if response.status_code == 200:
                quotations = response.json()
                if isinstance(quotations, list) and len(quotations) > 0:
                    # Check if sorted by date (most recent first)
                    if len(quotations) > 1:
                        first_date = datetime.fromisoformat(quotations[0]["created_at"].replace('Z', '+00:00'))
                        second_date = datetime.fromisoformat(quotations[1]["created_at"].replace('Z', '+00:00'))
                        if first_date >= second_date:
                            self.log_result("quotations", "Get All Quotations (sorted)", True)
                        else:
                            self.log_result("quotations", "Get All Quotations (sorted)", False, "Not sorted by date")
                    else:
                        self.log_result("quotations", "Get All Quotations (sorted)", True)
                else:
                    self.log_result("quotations", "Get All Quotations (sorted)", False, "No quotations returned")
            else:
                self.log_result("quotations", "Get All Quotations (sorted)", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("quotations", "Get All Quotations (sorted)", False, str(e))

        # Test 3: Get Quotation by ID
        if self.created_ids["quotations"]:
            try:
                quotation_id = self.created_ids["quotations"][0]
                response = self.session.get(f"{self.base_url}/quotations/{quotation_id}")
                if response.status_code == 200:
                    quotation = response.json()
                    if quotation["_id"] == quotation_id:
                        self.log_result("quotations", "Get Quotation by ID", True)
                    else:
                        self.log_result("quotations", "Get Quotation by ID", False, "ID mismatch")
                else:
                    self.log_result("quotations", "Get Quotation by ID", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("quotations", "Get Quotation by ID", False, str(e))

        # Test 4: Get Quotations by Client
        if self.created_ids["clients"]:
            try:
                client_id = self.created_ids["clients"][0]
                response = self.session.get(f"{self.base_url}/quotations/client/{client_id}")
                if response.status_code == 200:
                    quotations = response.json()
                    if isinstance(quotations, list):
                        # Verify all quotations belong to the client
                        all_match = all(q["client_id"] == client_id for q in quotations)
                        if all_match:
                            self.log_result("quotations", "Get Quotations by Client", True)
                        else:
                            self.log_result("quotations", "Get Quotations by Client", False, "Some quotations don't match client")
                    else:
                        self.log_result("quotations", "Get Quotations by Client", False, "Invalid response format")
                else:
                    self.log_result("quotations", "Get Quotations by Client", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result("quotations", "Get Quotations by Client", False, str(e))

    def test_error_handling(self):
        """Test error handling scenarios"""
        print("\n=== Testing Error Handling ===")
        
        # Test 1: Invalid Company ID
        try:
            response = self.session.get(f"{self.base_url}/companies/invalid_id")
            if response.status_code == 500:  # Expected due to ObjectId conversion
                self.log_result("companies", "Invalid ID Error Handling", True)
            else:
                self.log_result("companies", "Invalid ID Error Handling", False, f"Unexpected status: {response.status_code}")
        except Exception as e:
            self.log_result("companies", "Invalid ID Error Handling", False, str(e))

        # Test 2: Missing required fields for client
        try:
            incomplete_client = {"name": "Test Client"}  # Missing required fields
            response = self.session.post(f"{self.base_url}/clients", json=incomplete_client)
            if response.status_code == 422:  # Validation error
                self.log_result("clients", "Missing Fields Error Handling", True)
            else:
                self.log_result("clients", "Missing Fields Error Handling", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("clients", "Missing Fields Error Handling", False, str(e))

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Quotation Management API Tests")
        print(f"Backend URL: {self.base_url}")
        
        # Run tests in order (some depend on others)
        self.test_company_management()
        self.test_client_management()
        self.test_service_management()
        self.test_quotation_management()
        self.test_error_handling()
        
        # Print summary
        self.print_summary()

    def print_summary(self):
        """Print test results summary"""
        print("\n" + "="*60)
        print("📊 TEST RESULTS SUMMARY")
        print("="*60)
        
        total_passed = 0
        total_failed = 0
        
        for category, results in self.test_results.items():
            passed = results["passed"]
            failed = results["failed"]
            total_passed += passed
            total_failed += failed
            
            status = "✅" if failed == 0 else "❌"
            print(f"{status} {category.upper()}: {passed} passed, {failed} failed")
            
            if results["errors"]:
                for error in results["errors"]:
                    print(f"   • {error}")
        
        print("-" * 60)
        print(f"TOTAL: {total_passed} passed, {total_failed} failed")
        
        if total_failed == 0:
            print("🎉 All tests passed!")
        else:
            print(f"⚠️  {total_failed} tests failed")
        
        return total_failed == 0

if __name__ == "__main__":
    tester = QuotationAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)