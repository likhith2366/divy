#!/bin/bash

# Admin Setup Script for DIVY Marketplace
echo "🏠 DIVY Marketplace Admin Setup"
echo "================================"

# Navigate to the Django project directory
cd /Users/skona/NYU/NYU_SWE/marketproj

# Activate virtual environment and create admin user
echo "📝 Creating admin user..."
/Users/skona/NYU/NYU_SWE/.venv/bin/python manage.py create_admin

echo ""
echo "✅ Admin Setup Complete!"
echo ""
echo "🔑 Admin Credentials:"
echo "   Username: admin"
echo "   Password: admin"
echo ""
echo "🌐 How to Access Admin:"
echo "   1. Go to http://localhost:3000"
echo "   2. Login with admin/admin"
echo "   3. Click 'Admin Dashboard' in the navigation"
echo ""
echo "⚡ Admin Features:"
echo "   • View dashboard statistics"
echo "   • Approve/reject asset listings"
echo "   • Manage users and roles"
echo "   • Add funds to user wallets"
echo "   • View all transactions"
echo ""
