from django.core.management.base import BaseCommand
from users.models import User
from marketplace.models import Asset
from decimal import Decimal

class Command(BaseCommand):
    help = 'Create sample property listings for testing'

    def handle(self, *args, **options):
        # Get or create a test user
        user, created = User.objects.get_or_create(
            username='testuser',
            defaults={
                'email': 'test@example.com',
                'phone': '555-123-4567'
            }
        )

        if created:
            self.stdout.write(self.style.SUCCESS(f'Created test user: {user.username}'))
        else:
            self.stdout.write(f'Using existing test user: {user.username}')

        # Sample listings data
        listings = [
            {
                'title': 'Modern Downtown Loft',
                'description': 'Stunning modern loft in downtown with city views.',
                'address': '123 Main St, Downtown, NY 10001',
                'total_price': 750000,
                'total_shares': 750,
                'property_details': {
                    'property_type': 'Condo',
                    'bedrooms': 2,
                    'bathrooms': 2.0,
                    'square_footage': 1200,
                    'year_built': 2018,
                    'lot_size': '0.15 acres',
                    'parking_spaces': 1,
                    'garage_spaces': 1,
                    'architectural_style': 'Contemporary',
                    'stories': 1,
                    'hoa_fees': 450,
                    'property_taxes': 4800,
                    'walk_score': 95,
                    'transit_score': 88,
                    'bike_score': 82,
                    'nearby_schools': 'A+ rated schools within 2 miles',
                    'school_district': 'Downtown School District',
                    'neighborhood_description': 'Vibrant downtown neighborhood with excellent amenities, restaurants, and public transportation.',
                    'listing_agent': 'Sarah Johnson',
                    'agent_phone': '(555) 123-4567',
                    'agent_email': 'sarah.johnson@realty.com',
                    'listing_office': 'Downtown Realty Group',
                    'days_on_market': 12,
                    'mls_number': 'MLS123456',
                    'interior_features': ['Hardwood Floors', 'Updated Kitchen', 'Stainless Steel Appliances', 'Walk-in Closet'],
                    'exterior_features': ['Front Porch', 'Landscaping', 'Sprinkler System'],
                    'appliances': ['Dishwasher', 'Garbage Disposal', 'Refrigerator', 'Range/Oven', 'Microwave'],
                    'community_amenities': ['Fitness Center', 'Rooftop Terrace', 'Business Center']
                }
            },
            {
                'title': 'Charming Victorian Home',
                'description': 'Beautifully restored Victorian home with garden.',
                'address': '456 Oak Ave, Historic District, NY 10002',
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
                    'hoa_fees': 0,
                    'walk_score': 78,
                    'listing_agent': 'Michael Chen',
                    'days_on_market': 28
                }
            },
            {
                'title': 'Luxury High-Rise Condo',
                'description': 'Spectacular luxury condo with panoramic views.',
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
                    'hoa_fees': 850,
                    'walk_score': 92,
                    'listing_agent': 'Emma Rodriguez',
                    'days_on_market': 8
                }
            },
            {
                'title': 'Cozy Mountain Cottage',
                'description': 'Charming cottage nestled in the mountains.',
                'address': '321 Pine Rd, Mountain View, NY 10004',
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
                    'hoa_fees': 0,
                    'walk_score': 45,
                    'listing_agent': 'David Wilson',
                    'days_on_market': 35
                }
            },
            {
                'title': 'Contemporary Townhouse',
                'description': 'Modern townhouse with attached garage.',
                'address': '654 Elm St, Suburbia, NY 10005',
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
                    'hoa_fees': 225,
                    'walk_score': 67,
                    'listing_agent': 'Lisa Park',
                    'days_on_market': 19
                }
            },
            {
                'title': 'Spacious Family Home',
                'description': 'Large family home with pool and excellent schools.',
                'address': '987 Maple Dr, Family Town, NY 10006',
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
                    'hoa_fees': 0,
                    'walk_score': 52,
                    'listing_agent': 'Robert Taylor',
                    'days_on_market': 41
                }
            },
            {
                'title': 'Penthouse with Skyline Views',
                'description': 'Exclusive penthouse with panoramic city views.',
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
                    'hoa_fees': 1250,
                    'walk_score': 98,
                    'listing_agent': 'Victoria Kensington',
                    'days_on_market': 5
                }
            }
        ]

        created_count = 0
        for listing_data in listings:
            try:
                # Check if listing already exists
                existing = Asset.objects.filter(
                    title=listing_data['title'],
                    address=listing_data['address']
                ).first()

                if existing:
                    self.stdout.write(f'Listing already exists: {listing_data["title"]}')
                    continue

                # Create the asset
                price_per_share = Decimal(str(listing_data['total_price'])) / listing_data['total_shares']
                shares_available = listing_data['total_shares']  # All shares available initially

                # Create asset manually to avoid any issues with create()
                asset = Asset(
                    title=listing_data['title'],
                    description=listing_data['description'],
                    address=listing_data['address'],
                    asset_type="REAL_ESTATE",
                    total_price=Decimal(str(listing_data['total_price'])),
                    price_per_share=price_per_share,
                    total_shares=listing_data['total_shares'],
                    shares_available=shares_available,
                    created_by=user,
                    property_details=listing_data['property_details']
                )
                asset.save()

                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created: {asset.title} (ID: {asset.id})')
                )

            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'Failed to create {listing_data["title"]}: {e}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'\nSuccessfully created {created_count} sample listings!')
        )
        self.stdout.write(
            self.style.WARNING('Run: python manage.py create_sample_listings')
        )
