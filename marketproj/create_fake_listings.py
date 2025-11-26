#!/usr/bin/env python3
"""
Script to create fake property listings for testing
Run this script from the marketproj directory: python create_fake_listings.py
"""

import os
import sys
import django
from decimal import Decimal
from datetime import datetime, timedelta
import random

# Configure Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'marketproj.settings')
django.setup()

from marketplace.models import Asset
from users.models import User

def create_fake_listings():
    """Create 7 fake property listings with comprehensive data"""

    # Get or create a test user
    user, created = User.objects.get_or_create(
        username='testuser',
        defaults={
            'email': 'test@example.com',
            'first_name': 'Test',
            'last_name': 'User'
        }
    )

    fake_listings = [
        {
            'title': 'Modern Downtown Loft with City Views',
            'description': 'Stunning modern loft in the heart of downtown. Features floor-to-ceiling windows, exposed brick, and premium finishes throughout.',
            'address': '123 Main Street, Downtown, NY 10001',
            'total_price': 750000,
            'total_shares': 750,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 2,
                'bathrooms': 2.0,
                'square_footage': 1200,
                'year_built': 2018,
                'parking_spaces': 1,
                'stories': '1',
                'architectural_style': 'Contemporary',
                'property_features': ['Hardwood Floors', 'Floor-to-ceiling Windows', 'Exposed Brick'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator'],
                'hoa_fees': 450,
                'walk_score': 95,
                'listing_agent': 'Sarah Johnson',
                'agent_phone': '(555) 123-4567',
                'days_on_market': 12
            }
        },
        {
            'title': 'Charming Victorian Home with Garden',
            'description': 'Beautifully restored Victorian home featuring original hardwood floors and a private garden.',
            'address': '456 Oak Avenue, Historic District, NY 10002',
            'total_price': 950000,
            'total_shares': 950,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 4,
                'bathrooms': 3.5,
                'square_footage': 2800,
                'year_built': 1895,
                'parking_spaces': 2,
                'architectural_style': 'Victorian',
                'property_features': ['Hardwood Floors', 'Fireplace', 'Garden'],
                'hoa_fees': 0,
                'walk_score': 78,
                'listing_agent': 'Michael Chen',
                'days_on_market': 28
            }
        },
        {
            'title': 'Luxury High-Rise Condo with Panoramic Views',
            'description': 'Spectacular luxury condo with breathtaking city views and premium amenities.',
            'address': '789 Sky Tower, Uptown, NY 10003',
            'total_price': 1200000,
            'total_shares': 1200,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 3,
                'bathrooms': 2.5,
                'square_footage': 1800,
                'year_built': 2020,
                'parking_spaces': 2,
                'architectural_style': 'Modern',
                'property_features': ['Floor-to-ceiling Windows', 'Balcony'],
                'hoa_fees': 850,
                'walk_score': 92,
                'listing_agent': 'Emma Rodriguez',
                'days_on_market': 8
            }
        },
        {
            'title': 'Cozy Cottage with Mountain Views',
            'description': 'Charming cottage nestled in the mountains with stunning views.',
            'address': '321 Pine Road, Mountain View, NY 10004',
            'total_price': 425000,
            'total_shares': 425,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 3,
                'bathrooms': 2.0,
                'square_footage': 1600,
                'year_built': 1950,
                'parking_spaces': 3,
                'architectural_style': 'Cottage',
                'property_features': ['Fireplace', 'Deck', 'Garden'],
                'hoa_fees': 0,
                'walk_score': 45,
                'listing_agent': 'David Wilson',
                'days_on_market': 35
            }
        },
        {
            'title': 'Contemporary Townhouse with Garage',
            'description': 'Modern townhouse featuring an attached garage and contemporary design.',
            'address': '654 Elm Street, Suburbia, NY 10005',
            'total_price': 675000,
            'total_shares': 675,
            'property_details': {
                'property_type': 'Townhouse',
                'bedrooms': 3,
                'bathrooms': 2.5,
                'square_footage': 2100,
                'year_built': 2015,
                'parking_spaces': 2,
                'architectural_style': 'Contemporary',
                'property_features': ['Garage', 'Patio'],
                'hoa_fees': 225,
                'walk_score': 67,
                'listing_agent': 'Lisa Park',
                'days_on_market': 19
            }
        },
        {
            'title': 'Spacious Family Home with Pool',
            'description': 'Large family home featuring a swimming pool and excellent schools nearby.',
            'address': '987 Maple Drive, Family Town, NY 10006',
            'total_price': 875000,
            'total_shares': 875,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 4,
                'bathrooms': 3.0,
                'square_footage': 3200,
                'year_built': 1998,
                'parking_spaces': 3,
                'architectural_style': 'Colonial',
                'property_features': ['Swimming Pool', 'Finished Basement'],
                'hoa_fees': 0,
                'walk_score': 52,
                'listing_agent': 'Robert Taylor',
                'days_on_market': 41
            }
        },
        {
            'title': 'Penthouse Loft with Skyline Views',
            'description': 'Exclusive penthouse loft with panoramic city skyline views.',
            'address': '147 Skyline Plaza, Penthouse, NY 10007',
            'total_price': 2500000,
            'total_shares': 2500,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 3,
                'bathrooms': 3.5,
                'square_footage': 2500,
                'year_built': 2019,
                'parking_spaces': 3,
                'architectural_style': 'Modern',
                'property_features': ['Terrace', 'Floor-to-ceiling Windows'],
                'hoa_fees': 1250,
                'walk_score': 98,
                'listing_agent': 'Victoria Kensington',
                'days_on_market': 5
            }
        }
    ]

    print("Creating 7 fake property listings...")

    created_listings = []
    for listing_data in fake_listings:
        try:
            # Create the asset
            asset = Asset.objects.create(
                title=listing_data['title'],
                description=listing_data['description'],
                address=listing_data['address'],
                asset_type="REAL_ESTATE",
                total_price=Decimal(str(listing_data['total_price'])),
                total_shares=listing_data['total_shares'],
                created_by=user,
                property_details=listing_data['property_details']
            )

            created_listings.append(asset)
            print(f"✓ Created: {asset.title}")

        except Exception as e:
            print(f"✗ Failed to create {listing_data['title']}: {e}")

    print(f"\nSuccessfully created {len(created_listings)} fake listings!")

if __name__ == "__main__":
    create_fake_listings()


