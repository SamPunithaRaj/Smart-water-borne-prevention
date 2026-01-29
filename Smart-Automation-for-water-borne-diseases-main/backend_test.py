#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class PHEWSAPITester:
    def __init__(self, base_url="https://aquaalert-2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.public_token = None
        self.volunteer_token = None
        self.public_user_data = None
        self.volunteer_user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    token: Optional[str] = None, expected_status: int = 200) -> tuple:
        """Make HTTP request and return success status and response"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text[:200]}
            
            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.make_request("GET", "")
        expected_message = "PHEWS API - Public Health Early Warning System"
        
        if success and response.get("message") == expected_message:
            self.log_test("Root API Endpoint", True, f"Message: {response.get('message')}")
        else:
            self.log_test("Root API Endpoint", False, f"Response: {response}")

    def test_admin_login(self):
        """Test admin login with demo credentials"""
        login_data = {
            "email": "admin@phews.gov.in",
            "password": "admin123"
        }
        
        success, response = self.make_request("POST", "auth/login", login_data)
        
        if success and "access_token" in response:
            self.admin_token = response["access_token"]
            user = response.get("user", {})
            if user.get("role") == "admin":
                self.log_test("Admin Login", True, f"Admin user: {user.get('name')}")
            else:
                self.log_test("Admin Login", False, f"Wrong role: {user.get('role')}")
        else:
            self.log_test("Admin Login", False, f"Response: {response}")

    def test_public_registration(self):
        """Test public user registration"""
        timestamp = datetime.now().strftime("%H%M%S")
        register_data = {
            "email": f"test_public_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test Public User {timestamp}",
            "zone_id": "mumbai_central",
            "locality": "Test Locality"
        }
        
        success, response = self.make_request("POST", "auth/register/public", register_data, expected_status=200)
        
        if success and "access_token" in response:
            self.public_token = response["access_token"]
            self.public_user_data = response.get("user", {})
            user = response.get("user", {})
            self.log_test("Public User Registration", True, f"User: {user.get('name')}, Zone: {user.get('zone_id')}")
        else:
            self.log_test("Public User Registration", False, f"Response: {response}")

    def test_volunteer_registration(self):
        """Test volunteer user registration"""
        timestamp = datetime.now().strftime("%H%M%S")
        register_data = {
            "email": f"test_volunteer_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test Volunteer {timestamp}",
            "volunteer_id": f"VOL{timestamp}",
            "assigned_zone": "delhi_north",
            "locality": "Test Volunteer Locality"
        }
        
        success, response = self.make_request("POST", "auth/register/volunteer", register_data, expected_status=200)
        
        if success and "access_token" in response:
            self.volunteer_token = response["access_token"]
            self.volunteer_user_data = response.get("user", {})
            user = response.get("user", {})
            self.log_test("Volunteer Registration", True, f"User: {user.get('name')}, ID: {user.get('volunteer_id')}")
        else:
            self.log_test("Volunteer Registration", False, f"Response: {response}")

    def test_get_regions(self):
        """Test getting India regions"""
        success, response = self.make_request("GET", "regions")
        
        if success and isinstance(response, list) and len(response) > 0:
            mumbai_found = any(r.get("id") == "mumbai_central" for r in response)
            delhi_found = any(r.get("id") == "delhi_north" for r in response)
            
            if mumbai_found and delhi_found and len(response) >= 25:
                self.log_test("Get Regions", True, f"Found {len(response)} regions including Mumbai Central and Delhi North")
            else:
                self.log_test("Get Regions", False, f"Expected 25+ regions with Mumbai Central and Delhi North, got {len(response)}")
        else:
            self.log_test("Get Regions", False, f"Response: {response}")

    def test_risk_zones(self):
        """Test getting risk zones"""
        success, response = self.make_request("GET", "zones/risk")
        
        if success and isinstance(response, list):
            if len(response) > 0:
                sample_zone = response[0]
                required_fields = ["zone_id", "zone_name", "risk_level", "risk_score", "confidence"]
                has_all_fields = all(field in sample_zone for field in required_fields)
                
                if has_all_fields:
                    self.log_test("Get Risk Zones", True, f"Found {len(response)} risk zones with proper structure")
                else:
                    missing = [f for f in required_fields if f not in sample_zone]
                    self.log_test("Get Risk Zones", False, f"Missing fields: {missing}")
            else:
                self.log_test("Get Risk Zones", False, "No risk zones returned")
        else:
            self.log_test("Get Risk Zones", False, f"Response: {response}")

    def test_symptom_checkin(self):
        """Test symptom check-in (requires public user authentication)"""
        if not self.public_token:
            self.log_test("Symptom Check-in", False, "No public token available")
            return
        
        checkin_data = {
            "diarrhea": True,
            "fever": False,
            "vomiting": True,
            "abdominal_pain": False,
            "weakness": True
        }
        
        success, response = self.make_request("POST", "public/checkin", checkin_data, self.public_token)
        
        if success and "message" in response:
            self.log_test("Symptom Check-in", True, response.get("message"))
        else:
            self.log_test("Symptom Check-in", False, f"Response: {response}")

    def test_volunteer_report(self):
        """Test volunteer field report submission"""
        if not self.volunteer_token:
            self.log_test("Volunteer Report", False, "No volunteer token available")
            return
        
        report_data = {
            "estimated_affected": 25,
            "observed_risk": "moderate",
            "trend_indicator": "stable",
            "water_quality_concern": True,
            "sanitation_issue": False,
            "notes": "Test field report from automated testing"
        }
        
        success, response = self.make_request("POST", "volunteer/report", report_data, self.volunteer_token)
        
        if success and "message" in response:
            self.log_test("Volunteer Report", True, response.get("message"))
        else:
            self.log_test("Volunteer Report", False, f"Response: {response}")

    def test_chatbot(self):
        """Test chatbot functionality"""
        test_messages = [
            {"message": "hello", "expected_type": "greeting"},
            {"message": "cholera", "expected_type": "disease_info"},
            {"message": "symptoms", "expected_type": "symptoms"},
            {"message": "prevention", "expected_type": "prevention"}
        ]
        
        chatbot_success = 0
        for test_msg in test_messages:
            success, response = self.make_request("POST", "chatbot", {"message": test_msg["message"]})
            
            if success and response.get("type") == test_msg["expected_type"]:
                chatbot_success += 1
            
        if chatbot_success == len(test_messages):
            self.log_test("Chatbot Responses", True, f"All {len(test_messages)} test messages responded correctly")
        else:
            self.log_test("Chatbot Responses", False, f"Only {chatbot_success}/{len(test_messages)} responses correct")

    def test_awareness_content(self):
        """Test awareness page content"""
        success, response = self.make_request("GET", "awareness")
        
        if success and "sections" in response:
            sections = response["sections"]
            if len(sections) >= 3:  # Expecting multiple sections
                self.log_test("Awareness Content", True, f"Found {len(sections)} awareness sections")
            else:
                self.log_test("Awareness Content", False, f"Only {len(sections)} sections found")
        else:
            self.log_test("Awareness Content", False, f"Response: {response}")

    def test_admin_dashboard(self):
        """Test admin dashboard access"""
        if not self.admin_token:
            self.log_test("Admin Dashboard", False, "No admin token available")
            return
        
        success, response = self.make_request("GET", "admin/dashboard", token=self.admin_token)
        
        if success and "summary" in response:
            summary = response["summary"]
            required_keys = ["total_zones", "risk_distribution", "weekly_checkins", "total_volunteer_reports"]
            has_all_keys = all(key in summary for key in required_keys)
            
            if has_all_keys:
                self.log_test("Admin Dashboard", True, f"Dashboard loaded with summary data")
            else:
                missing = [k for k in required_keys if k not in summary]
                self.log_test("Admin Dashboard", False, f"Missing summary keys: {missing}")
        else:
            self.log_test("Admin Dashboard", False, f"Response: {response}")

    def test_public_dashboard(self):
        """Test public user dashboard access"""
        if not self.public_token:
            self.log_test("Public Dashboard", False, "No public token available")
            return
        
        success, response = self.make_request("GET", "public/dashboard", token=self.public_token)
        
        if success and "user" in response:
            self.log_test("Public Dashboard", True, "Public dashboard accessible")
        else:
            self.log_test("Public Dashboard", False, f"Response: {response}")

    def test_volunteer_dashboard(self):
        """Test volunteer dashboard access"""
        if not self.volunteer_token:
            self.log_test("Volunteer Dashboard", False, "No volunteer token available")
            return
        
        success, response = self.make_request("GET", "volunteer/dashboard", token=self.volunteer_token)
        
        if success and "user" in response:
            self.log_test("Volunteer Dashboard", True, "Volunteer dashboard accessible")
        else:
            self.log_test("Volunteer Dashboard", False, f"Response: {response}")

    def test_zone_intelligence(self):
        """Test zone intelligence endpoint"""
        success, response = self.make_request("GET", "zones/mumbai_central/intelligence")
        
        if success and "zone_id" in response:
            required_fields = ["zone_name", "risk_level", "confidence", "contributing_factors", "ai_suggested_actions"]
            has_all_fields = all(field in response for field in required_fields)
            
            if has_all_fields:
                self.log_test("Zone Intelligence", True, f"Intelligence data for {response.get('zone_name')}")
            else:
                missing = [f for f in required_fields if f not in response]
                self.log_test("Zone Intelligence", False, f"Missing fields: {missing}")
        else:
            self.log_test("Zone Intelligence", False, f"Response: {response}")

    def test_admin_advisory(self):
        """Test admin advisory creation"""
        if not self.admin_token:
            self.log_test("Admin Advisory", False, "No admin token available")
            return
        
        advisory_data = {
            "title": "Test Health Advisory",
            "content": "This is a test advisory for automated testing",
            "zone_ids": ["mumbai_central"],
            "severity": "moderate",
            "preventive_actions": ["Boil water before drinking", "Wash hands frequently"]
        }
        
        success, response = self.make_request("POST", "admin/advisory", advisory_data, self.admin_token)
        
        if success and "message" in response:
            self.log_test("Admin Advisory", True, response.get("message"))
        else:
            self.log_test("Admin Advisory", False, f"Response: {response}")

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🧪 Starting PHEWS API Test Suite")
        print("=" * 50)
        
        # Basic API tests
        self.test_root_endpoint()
        
        # Authentication tests
        self.test_admin_login()
        self.test_public_registration()
        self.test_volunteer_registration()
        
        # Public API tests
        self.test_get_regions()
        self.test_risk_zones()
        self.test_chatbot()
        self.test_awareness_content()
        
        # Authenticated API tests
        self.test_symptom_checkin()
        self.test_volunteer_report()
        
        # Dashboard tests
        self.test_admin_dashboard()
        self.test_public_dashboard()
        self.test_volunteer_dashboard()
        
        # Additional API tests
        self.test_zone_intelligence()
        self.test_admin_advisory()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

    def get_test_summary(self):
        """Get detailed test summary"""
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": round((self.tests_passed / self.tests_run) * 100, 1) if self.tests_run > 0 else 0,
            "test_results": self.test_results
        }

def main():
    tester = PHEWSAPITester()
    exit_code = tester.run_all_tests()
    
    # Save detailed results
    summary = tester.get_test_summary()
    with open("/app/backend_test_results.json", "w") as f:
        json.dump(summary, f, indent=2)
    
    return exit_code

if __name__ == "__main__":
    sys.exit(main())