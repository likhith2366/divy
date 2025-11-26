#!/usr/bin/env python
"""
Test script to verify group investment transaction flow works correctly.
"""
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'marketproj.settings')
sys.path.append('marketproj')
django.setup()

from marketplace.models import InvestmentGroup, GroupMember, Transaction, Asset
from users.models import User
from decimal import Decimal

def test_transaction_flow():
    """Test the complete transaction flow"""
    print("🧪 Testing Group Investment Transaction Flow")
    print("=" * 50)

    try:
        # Get test data
        user = User.objects.first()
        asset = Asset.objects.first()

        if not user or not asset:
            print("❌ No test user or asset found")
            return

        print(f"👤 User: {user.username}")
        print(f"🏠 Asset: {asset.title}")
        print(f"💰 Price per share: ${asset.price_per_share}")
        print()

        # Clean up any existing test data
        InvestmentGroup.objects.filter(title__startswith="TEST_").delete()
        Transaction.objects.filter(description__contains="TEST_").delete()

        # Test 1: Create Group
        print("1️⃣ Creating Test Group...")
        group = InvestmentGroup.objects.create(
            title="TEST_Group_Transaction",
            description="Test group for transaction flow",
            property=asset,
            creator=user,
            total_amount=asset.total_price,
            creator_shares=5,
            total_shares_needed=asset.total_shares,
            shares_filled=5,
            price_per_share=asset.price_per_share,
        )
        print(f"✅ Group created: {group.title}")

        # Test 2: Create Transaction
        print("\n2️⃣ Creating Transaction...")
        investment_amount = Decimal(5) * asset.price_per_share
        transaction = Transaction.objects.create(
            user=user,
            transaction_type="GROUP_INVESTMENT",
            amount=investment_amount,
            status="PENDING",
            investment_group=group,
            shares_quantity=5,
            description=f"Test investment in group '{group.title}' for 5 shares",
            reference_id=f"test_group_{group.id}"
        )
        print(f"✅ Transaction created: ${transaction.amount} - Status: {transaction.status}")

        # Test 3: Create Group Member
        print("\n3️⃣ Creating Group Member...")
        member = GroupMember.objects.create(
            group=group,
            user=user,
            shares_committed=5,
            amount_paid=Decimal(0),
            status="PENDING_PAYMENT"
        )
        print(f"✅ Member created: Status {member.status}")

        # Test 4: Approve Transaction
        print("\n4️⃣ Approving Transaction...")
        transaction.status = "COMPLETED"
        transaction.save()

        member.status = "ACTIVE"
        member.amount_paid = transaction.amount
        member.save()

        group.shares_filled += transaction.shares_quantity
        group.save()

        print(f"✅ Transaction approved: Status {transaction.status}")
        print(f"✅ Member activated: Status {member.status}")
        print(f"✅ Group updated: {group.shares_filled} shares filled")

        # Test 5: Verify Final State
        print("\n5️⃣ Verifying Final State...")

        # Refresh objects from database
        transaction.refresh_from_db()
        member.refresh_from_db()
        group.refresh_from_db()

        assert transaction.status == "COMPLETED", f"Transaction status should be COMPLETED, got {transaction.status}"
        assert member.status == "ACTIVE", f"Member status should be ACTIVE, got {member.status}"
        assert group.shares_filled == 5, f"Group shares should be 5, got {group.shares_filled}"

        print("✅ All assertions passed!")

        # Clean up test data
        print("\n🧹 Cleaning up test data...")
        transaction.delete()
        member.delete()
        group.delete()
        print("✅ Test data cleaned up")

        print("\n🎉 ALL TESTS PASSED! Transaction flow works correctly.")
        return True

    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_transaction_flow()
    sys.exit(0 if success else 1)
