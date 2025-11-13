from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from django.urls import reverse
from decimal import Decimal

from users.models import User
from userauth.jwtutils import generate_jwt
from .models import Asset, Wallet, AssetOwnership, Transaction


class MarketplaceTests(APITestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Create test users
        self.user_data = {
            "username": "testuser",
            "password": "password123",
            "email": "test@example.com",
            "phone": "1234567890",
        }
        
        self.user = User.objects.create(**self.user_data)
        self.token = generate_jwt(self.user)
        
        # Create test asset
        self.asset_data = {
            "title": "Test Property",
            "description": "A nice test property",
            "address": "123 Test Street",
            "asset_type": "REAL_ESTATE",
            "total_price": "100000.00",
            "total_shares": 100,
        }
        
        self.asset = Asset.objects.create(
            **self.asset_data,
            created_by=self.user,
            price_per_share=Decimal('1000.00'),
            shares_available=100,
            status='ACTIVE'
        )
    
    def test_create_asset(self):
        """Test creating a new asset"""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")
        
        new_asset_data = {
            "title": "New Test Property",
            "description": "Another test property",
            "address": "456 Test Ave",
            "asset_type": "REAL_ESTATE",
            "total_price": "50000.00",
            "total_shares": 50,
        }
        
        response = self.client.post('/marketplace/assets/create', new_asset_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], new_asset_data['title'])
    
    def test_list_assets(self):
        """Test listing all assets"""
        response = self.client.get('/marketplace/assets/list')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_get_wallet(self):
        """Test getting user wallet"""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")
        
        response = self.client.get('/marketplace/wallet/get')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['balance'], '0.00')
    
    def test_deposit_funds(self):
        """Test depositing funds to wallet"""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")
        
        deposit_data = {"amount": "1000.00"}
        response = self.client.post('/marketplace/wallet/deposit', deposit_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['balance'], '1000.00')
    
    def test_buy_shares(self):
        """Test buying shares of an asset"""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")
        
        # First deposit funds
        deposit_data = {"amount": "5000.00"}
        self.client.post('/marketplace/wallet/deposit', deposit_data, format='json')
        
        # Then buy shares
        buy_data = {
            "asset_id": self.asset.id,
            "shares": 3
        }
        
        response = self.client.post('/marketplace/trading/buy', buy_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['shares_owned'], 3)
    
    def test_get_portfolio(self):
        """Test getting user portfolio"""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")
        
        # First buy some shares
        Wallet.objects.create(user=self.user, balance=Decimal('5000.00'))
        AssetOwnership.objects.create(
            user=self.user,
            asset=self.asset,
            shares_owned=5,
            purchase_price_per_share=Decimal('1000.00'),
            total_investment=Decimal('5000.00')
        )
        
        response = self.client.get('/marketplace/portfolio/get')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['shares_owned'], 5)
