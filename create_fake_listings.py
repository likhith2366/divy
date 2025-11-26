#!/usr/bin/env python3
"""
Script to create fake property listings for testing
Run this script from the marketproj directory: python ../create_fake_listings.py
"""

import os
import sys
import django
from decimal import Decimal
from datetime import datetime, timedelta
import random

# Add the project directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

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
            'description': 'Stunning modern loft in the heart of downtown. Features floor-to-ceiling windows, exposed brick, and premium finishes throughout. Walking distance to restaurants, shopping, and public transit.',
            'address': '123 Main Street, Downtown, NY 10001',
            'total_price': 750000,
            'total_shares': 750,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 2,
                'bathrooms': 2.0,
                'square_footage': 1200,
                'year_built': 2018,
                'lot_size': 'N/A',
                'parking_spaces': 1,
                'stories': '1',
                'architectural_style': 'Contemporary',
                'construction_type': 'Concrete',
                'roof_type': 'Flat',
                'foundation_type': 'Slab',
                'basement_finished': False,
                'attic_finished': False,
                'has_fireplace': False,
                'fireplace_count': 0,
                'property_features': ['Hardwood Floors', 'Floor-to-ceiling Windows', 'Exposed Brick', 'Updated Kitchen', 'Granite Countertops', 'Stainless Steel Appliances'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer'],
                'community_amenities': ['Fitness Center', 'Rooftop Terrace', 'Concierge', 'Security'],
                'property_condition': 'excellent',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Internet', 'Cable'],
                'hoa_fees': 450,
                'property_taxes': 8500,
                'estimated_monthly_payment': 3800,
                'down_payment_required': 150000,
                'financing_available': True,
                'walk_score': 95,
                'transit_score': 88,
                'bike_score': 82,
                'nearby_schools': 'Downtown Elementary (0.3 miles), City Middle School (0.8 miles), Metropolitan High School (1.2 miles)',
                'school_district': 'City School District',
                'noise_level': 'moderate',
                'neighborhood_description': 'Vibrant downtown neighborhood with excellent walkability. Close to major employers, cultural attractions, and public transportation. Mix of residential and commercial properties.',
                'listing_agent': 'Sarah Johnson',
                'agent_phone': '(555) 123-4567',
                'agent_email': 'sarah@premierrealty.com',
                'listing_office': 'Premier Realty Group',
                'mls_number': 'NYC123456',
                'days_on_market': 12
            }
        },
        {
            'title': 'Charming Victorian Home with Garden',
            'description': 'Beautifully restored Victorian home featuring original hardwood floors, crown molding, and a private garden. Updated kitchen and bathrooms while maintaining historic charm. Perfect for entertaining.',
            'address': '456 Oak Avenue, Historic District, NY 10002',
            'total_price': 950000,
            'total_shares': 950,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 4,
                'bathrooms': 3.5,
                'square_footage': 2800,
                'year_built': 1895,
                'lot_size': '0.25 acres',
                'parking_spaces': 2,
                'stories': '2',
                'architectural_style': 'Victorian',
                'construction_type': 'Wood',
                'roof_type': 'Shingle',
                'foundation_type': 'Basement',
                'basement_finished': True,
                'attic_finished': False,
                'has_fireplace': True,
                'fireplace_count': 2,
                'property_features': ['Hardwood Floors', 'Crown Molding', 'Fireplace', 'Updated Kitchen', 'Granite Countertops', 'Walk-in Closet', 'Master Suite', 'Garden', 'Deck', 'Fenced Yard'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer', 'Water Softener'],
                'community_amenities': ['Walking Trails'],
                'property_condition': 'excellent',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Sewer'],
                'hoa_fees': 0,
                'property_taxes': 12000,
                'estimated_monthly_payment': 4800,
                'down_payment_required': 190000,
                'financing_available': True,
                'walk_score': 78,
                'transit_score': 65,
                'bike_score': 71,
                'nearby_schools': 'Historic Elementary (0.4 miles), District Middle School (1.1 miles), Heritage High School (1.8 miles)',
                'school_district': 'Heritage School District',
                'noise_level': 'quiet',
                'neighborhood_description': 'Charming historic district with tree-lined streets and well-maintained homes. Quiet residential area with easy access to downtown. Strong sense of community with neighborhood events and local parks.',
                'listing_agent': 'Michael Chen',
                'agent_phone': '(555) 234-5678',
                'agent_email': 'michael@heritagehomes.com',
                'listing_office': 'Heritage Realty',
                'mls_number': 'NYC234567',
                'days_on_market': 28
            }
        },
        {
            'title': 'Luxury High-Rise Condo with Panoramic Views',
            'description': 'Spectacular luxury condo in a premier high-rise building. Floor-to-ceiling windows offer breathtaking city views. Premium amenities including concierge, fitness center, and rooftop pool.',
            'address': '789 Sky Tower, Uptown, NY 10003',
            'total_price': 1200000,
            'total_shares': 1200,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 3,
                'bathrooms': 2.5,
                'square_footage': 1800,
                'year_built': 2020,
                'lot_size': 'N/A',
                'parking_spaces': 2,
                'stories': '45',
                'architectural_style': 'Modern',
                'construction_type': 'Steel',
                'roof_type': 'Flat',
                'foundation_type': 'Slab',
                'basement_finished': False,
                'attic_finished': False,
                'has_fireplace': False,
                'fireplace_count': 0,
                'property_features': ['Floor-to-ceiling Windows', 'Hardwood Floors', 'Walk-in Closet', 'Master Suite', 'Updated Kitchen', 'Granite Countertops', 'Stainless Steel Appliances', 'Island', 'Balcony'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer', 'Wine Refrigerator'],
                'community_amenities': ['Fitness Center', 'Swimming Pool', 'Rooftop Terrace', 'Concierge', 'Security', 'Valet Parking', 'Business Center', 'Movie Theater'],
                'property_condition': 'excellent',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Internet', 'Cable'],
                'hoa_fees': 850,
                'property_taxes': 14500,
                'estimated_monthly_payment': 6100,
                'down_payment_required': 240000,
                'financing_available': True,
                'walk_score': 92,
                'transit_score': 95,
                'bike_score': 88,
                'nearby_schools': 'Skyline Elementary (0.6 miles), Tower Middle School (1.3 miles), Horizon High School (2.1 miles)',
                'school_district': 'Metropolitan School District',
                'noise_level': 'moderate',
                'neighborhood_description': 'Prestigious uptown neighborhood with luxury high-rises and excellent amenities. Walking distance to fine dining, shopping, and cultural attractions. Excellent public transportation options.',
                'listing_agent': 'Emma Rodriguez',
                'agent_phone': '(555) 345-6789',
                'agent_email': 'emma@luxuryproperties.com',
                'listing_office': 'Luxury Properties Inc',
                'mls_number': 'NYC345678',
                'days_on_market': 8
            }
        },
        {
            'title': 'Cozy Cottage with Mountain Views',
            'description': 'Charming cottage nestled in the mountains with stunning views. Perfect weekend getaway or full-time residence. Recently renovated with modern amenities while preserving rustic charm.',
            'address': '321 Pine Road, Mountain View, NY 10004',
            'total_price': 425000,
            'total_shares': 425,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 3,
                'bathrooms': 2.0,
                'square_footage': 1600,
                'year_built': 1950,
                'lot_size': '1.2 acres',
                'parking_spaces': 3,
                'stories': '1',
                'architectural_style': 'Cottage',
                'construction_type': 'Wood',
                'roof_type': 'Shingle',
                'foundation_type': 'Crawl',
                'basement_finished': False,
                'attic_finished': False,
                'has_fireplace': True,
                'fireplace_count': 1,
                'property_features': ['Hardwood Floors', 'Fireplace', 'Updated Kitchen', 'Tile Floors', 'Walk-in Closet', 'Deck', 'Garden', 'Landscaping'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer'],
                'community_amenities': ['Walking Trails', 'Lake Access'],
                'property_condition': 'very-good',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Well Water', 'Septic', 'Propane'],
                'hoa_fees': 0,
                'property_taxes': 5200,
                'estimated_monthly_payment': 2150,
                'down_payment_required': 85000,
                'financing_available': True,
                'walk_score': 45,
                'transit_score': 25,
                'bike_score': 35,
                'nearby_schools': 'Mountain Elementary (2.1 miles), Valley Middle School (4.3 miles), Peak High School (6.8 miles)',
                'school_district': 'Mountain School District',
                'noise_level': 'quiet',
                'neighborhood_description': 'Peaceful mountain community with hiking trails, scenic views, and a strong sense of community. Close to skiing, fishing, and outdoor recreation. About 45-minute drive to the city.',
                'listing_agent': 'David Wilson',
                'agent_phone': '(555) 456-7890',
                'agent_email': 'david@mountainrealty.com',
                'listing_office': 'Mountain Realty',
                'mls_number': 'NYC456789',
                'days_on_market': 35
            }
        },
        {
            'title': 'Contemporary Townhouse with Garage',
            'description': 'Modern townhouse featuring an attached garage, private patio, and contemporary design. Open floor plan with premium finishes throughout. Located in a quiet neighborhood close to parks and shopping.',
            'address': '654 Elm Street, Suburbia, NY 10005',
            'total_price': 675000,
            'total_shares': 675,
            'property_details': {
                'property_type': 'Townhouse',
                'bedrooms': 3,
                'bathrooms': 2.5,
                'square_footage': 2100,
                'year_built': 2015,
                'lot_size': '0.1 acres',
                'parking_spaces': 2,
                'stories': '2',
                'architectural_style': 'Contemporary',
                'construction_type': 'Brick',
                'roof_type': 'Shingle',
                'foundation_type': 'Slab',
                'basement_finished': False,
                'attic_finished': False,
                'has_fireplace': False,
                'fireplace_count': 0,
                'property_features': ['Hardwood Floors', 'Open Floor Plan', 'Updated Kitchen', 'Granite Countertops', 'Stainless Steel Appliances', 'Walk-in Closet', 'Master Suite', 'Garage', 'Patio', 'Fenced Yard'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer'],
                'community_amenities': ['Playground', 'Walking Trails'],
                'property_condition': 'excellent',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Sewer', 'Internet', 'Cable'],
                'hoa_fees': 225,
                'property_taxes': 7800,
                'estimated_monthly_payment': 3420,
                'down_payment_required': 135000,
                'financing_available': True,
                'walk_score': 67,
                'transit_score': 58,
                'bike_score': 62,
                'nearby_schools': 'Elm Elementary (0.5 miles), Oak Middle School (1.0 miles), Maple High School (1.8 miles)',
                'school_district': 'Suburban School District',
                'noise_level': 'quiet',
                'neighborhood_description': 'Family-friendly suburban neighborhood with excellent schools and parks. Close to shopping centers, restaurants, and major highways. Mix of single-family homes and townhouses.',
                'listing_agent': 'Lisa Park',
                'agent_phone': '(555) 567-8901',
                'agent_email': 'lisa@suburbanhomes.com',
                'listing_office': 'Suburban Realty Group',
                'mls_number': 'NYC567890',
                'days_on_market': 19
            }
        },
        {
            'title': 'Spacious Family Home with Pool',
            'description': 'Large family home featuring a swimming pool, 4 bedrooms, and plenty of space for entertaining. Recently updated kitchen and bathrooms. Located in a family-oriented neighborhood with excellent schools.',
            'address': '987 Maple Drive, Family Town, NY 10006',
            'total_price': 875000,
            'total_shares': 875,
            'property_details': {
                'property_type': 'House',
                'bedrooms': 4,
                'bathrooms': 3.0,
                'square_footage': 3200,
                'year_built': 1998,
                'lot_size': '0.35 acres',
                'parking_spaces': 3,
                'stories': '2',
                'architectural_style': 'Colonial',
                'construction_type': 'Vinyl',
                'roof_type': 'Shingle',
                'foundation_type': 'Basement',
                'basement_finished': True,
                'attic_finished': True,
                'has_fireplace': True,
                'fireplace_count': 1,
                'property_features': ['Hardwood Floors', 'Fireplace', 'Updated Kitchen', 'Granite Countertops', 'Stainless Steel Appliances', 'Walk-in Closet', 'Master Suite', 'Swimming Pool', 'Deck', 'Patio', 'Fenced Yard', 'Finished Basement', 'Finished Attic'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer', 'Water Softener'],
                'community_amenities': ['Playground', 'Tennis Court'],
                'property_condition': 'very-good',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Sewer', 'Internet', 'Cable'],
                'hoa_fees': 0,
                'property_taxes': 10500,
                'estimated_monthly_payment': 4430,
                'down_payment_required': 175000,
                'financing_available': True,
                'walk_score': 52,
                'transit_score': 45,
                'bike_score': 48,
                'nearby_schools': 'Maple Elementary (0.3 miles), Family Middle School (0.9 miles), Community High School (1.5 miles)',
                'school_district': 'Family School District',
                'noise_level': 'quiet',
                'neighborhood_description': 'Established family neighborhood with mature trees and well-maintained homes. Excellent schools and community amenities. Close to parks, shopping, and recreational facilities.',
                'listing_agent': 'Robert Taylor',
                'agent_phone': '(555) 678-9012',
                'agent_email': 'robert@familyrealty.com',
                'listing_office': 'Family Realty Advisors',
                'mls_number': 'NYC678901',
                'days_on_market': 41
            }
        },
        {
            'title': 'Penthouse Loft with Skyline Views',
            'description': 'Exclusive penthouse loft with panoramic city skyline views. Features an open floor plan, premium finishes, and a private rooftop terrace. The ultimate urban luxury living experience.',
            'address': '147 Skyline Plaza, Penthouse, NY 10007',
            'total_price': 2500000,
            'total_shares': 2500,
            'property_details': {
                'property_type': 'Condo',
                'bedrooms': 3,
                'bathrooms': 3.5,
                'square_footage': 2500,
                'year_built': 2019,
                'lot_size': 'N/A',
                'parking_spaces': 3,
                'stories': '50',
                'architectural_style': 'Modern',
                'construction_type': 'Steel',
                'roof_type': 'Flat',
                'foundation_type': 'Slab',
                'basement_finished': False,
                'attic_finished': False,
                'has_fireplace': False,
                'fireplace_count': 0,
                'property_features': ['Floor-to-ceiling Windows', 'Hardwood Floors', 'Open Floor Plan', 'Updated Kitchen', 'Granite Countertops', 'Stainless Steel Appliances', 'Walk-in Closet', 'Master Suite', 'Balcony', 'Terrace', 'Wine Cellar'],
                'appliances': ['Dishwasher', 'Microwave', 'Refrigerator', 'Range/Oven', 'Washer', 'Dryer', 'Wine Refrigerator', 'Garbage Disposal'],
                'community_amenities': ['Fitness Center', 'Swimming Pool', 'Rooftop Terrace', 'Concierge', 'Security', 'Valet Parking', 'Business Center', 'Spa', 'Movie Theater', 'Barbecue Area'],
                'property_condition': 'excellent',
                'zoning': 'Residential',
                'furnished': False,
                'utilities': ['Electricity', 'Gas', 'Water', 'Internet', 'Cable'],
                'hoa_fees': 1250,
                'property_taxes': 28500,
                'estimated_monthly_payment': 12650,
                'down_payment_required': 500000,
                'financing_available': True,
                'walk_score': 98,
                'transit_score': 100,
                'bike_score': 95,
                'nearby_schools': 'Elite Elementary (0.8 miles), Prestige Middle School (1.5 miles), Academy High School (2.3 miles)',
                'school_district': 'Elite School District',
                'noise_level': 'moderate',
                'neighborhood_description': 'Ultra-luxury downtown neighborhood with world-class amenities. Steps from fine dining, cultural institutions, and business districts. 24/7 concierge and security services.',
                'listing_agent': 'Victoria Kensington',
                'agent_phone': '(555) 789-0123',
                'agent_email': 'victoria@luxuryliving.com',
                'listing_office': 'Luxury Living Properties',
                'mls_number': 'NYC789012',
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
    print("\nListing IDs:")
    for listing in created_listings:
        print(f"- {listing.title}: ID {listing.id}")

if __name__ == "__main__":
    create_fake_listings()


