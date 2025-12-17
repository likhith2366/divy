from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction
from decimal import Decimal
from django.utils import timezone

from users.models import User
from marketplace.models import Asset, Wallet, Transaction, AssetOwnership
from userauth.jwtutils import jwt_required, get_user_from_request
from marketplace.serializers import (
    AssetSerializer,
    UserSerializer,
    TransactionSerializer,
)


# Admin decorator to check admin permissions
def admin_required(view_func):
    def wrapper(request, *args, **kwargs):
        user = get_user_from_request(request)
        if not user or not user.is_admin:
            return Response(
                {"error": "Admin access required"}, status=status.HTTP_403_FORBIDDEN
            )
        return view_func(request, *args, **kwargs)

    return wrapper


# ============ ADMIN DASHBOARD ENDPOINTS ============


@api_view(["GET"])
@jwt_required
@admin_required
def admin_dashboard(request):
    """Get admin dashboard statistics"""
    stats = {
        "total_users": User.objects.count(),
        "total_assets": Asset.objects.count(),
        "pending_assets": Asset.objects.filter(status="PENDING").count(),
        "active_assets": Asset.objects.filter(status="ACTIVE").count(),
        "sold_out_assets": Asset.objects.filter(status="SOLD_OUT").count(),
        "total_transactions": Transaction.objects.count(),
        "total_wallet_balance": sum([w.balance for w in Wallet.objects.all()]),
    }
    return Response(stats, status=status.HTTP_200_OK)


@api_view(["GET"])
@jwt_required
@admin_required
def admin_get_all_users(request):
    """Get all users with their details"""
    users = User.objects.all().order_by("-created_at")
    user_data = []

    for user in users:
        user_info = user.get_object()

        # Add wallet info
        try:
            wallet = user.wallet
            user_info["wallet_balance"] = str(wallet.balance)
        except Wallet.DoesNotExist:
            user_info["wallet_balance"] = "0.00"

        # Add asset count
        user_info["assets_created"] = user.created_assets.count()
        user_info["assets_owned"] = user.asset_ownerships.count()

        user_data.append(user_info)

    return Response(user_data, status=status.HTTP_200_OK)


@api_view(["GET"])
@jwt_required
@admin_required
def admin_get_all_assets(request):
    """Get all assets with creator details"""
    assets = Asset.objects.all().select_related("created_by").order_by("-created_at")
    serializer = AssetSerializer(assets, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@jwt_required
@admin_required
def admin_get_pending_assets(request):
    """Get all pending assets for approval"""
    assets = (
        Asset.objects.filter(status="PENDING")
        .select_related("created_by")
        .order_by("-created_at")
    )
    serializer = AssetSerializer(assets, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["PUT"])
@jwt_required
@admin_required
def admin_approve_asset(request, asset_id):
    """Approve an asset (admin only)"""
    try:
        asset = Asset.objects.get(id=asset_id)
        asset.status = "ACTIVE"
        asset.save()

        # Create transaction record for approval
        Transaction.objects.create(
            user=asset.created_by,
            transaction_type="ASSET_PURCHASE",
            amount=0,
            status="COMPLETED",
            asset=asset,
            description=f"Asset '{asset.title}' approved by admin",
            completed_at=timezone.now(),
        )

        serializer = AssetSerializer(asset)
        return Response(
            {
                "message": f"Asset '{asset.title}' approved successfully",
                "asset": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PUT"])
@jwt_required
@admin_required
def admin_reject_asset(request, asset_id):
    """Reject an asset (admin only)"""
    try:
        asset = Asset.objects.get(id=asset_id)
        asset.status = "INACTIVE"
        asset.save()

        serializer = AssetSerializer(asset)
        return Response(
            {"message": f"Asset '{asset.title}' rejected", "asset": serializer.data},
            status=status.HTTP_200_OK,
        )

    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["DELETE"])
@jwt_required
@admin_required
def admin_delete_asset(request, asset_id):
    """Delete an asset (admin only) - only if no shares sold"""
    try:
        asset = Asset.objects.get(id=asset_id)

        if asset.shares_sold > 0:
            return Response(
                {"error": "Cannot delete asset with sold shares"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        asset_title = asset.title
        asset.delete()

        return Response(
            {"message": f"Asset '{asset_title}' deleted successfully"},
            status=status.HTTP_200_OK,
        )

    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PUT"])
@jwt_required
@admin_required
def admin_update_user_role(request, user_id):
    """Update user role (admin only)"""
    try:
        user = User.objects.get(id=user_id)
        new_role = request.data.get("role")

        if new_role not in [0, 1]:
            return Response(
                {"error": "Role must be 0 (regular) or 1 (admin)"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.role = new_role
        user.save()

        return Response(
            {
                "message": f"User '{user.username}' role updated to {'Admin' if new_role == 1 else 'Regular'}",
                "user": user.get_object(),
            },
            status=status.HTTP_200_OK,
        )

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["GET"])
@jwt_required
@admin_required
def admin_get_all_transactions(request):
    """Get all transactions (admin only)"""
    transactions = (
        Transaction.objects.all()
        .select_related("user", "asset")
        .order_by("-created_at")
    )
    serializer = TransactionSerializer(transactions, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
@jwt_required
@admin_required
def admin_add_wallet_funds(request, user_id):
    """Add funds to a user's wallet (admin only)"""
    try:
        user = User.objects.get(id=user_id)
        amount = Decimal(str(request.data.get("amount", 0)))

        if amount <= 0:
            return Response(
                {"error": "Amount must be positive"}, status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            wallet, created = Wallet.objects.get_or_create(user=user)
            wallet.balance += amount
            wallet.save()

            # Create transaction record
            Transaction.objects.create(
                user=user,
                transaction_type="DEPOSIT",
                amount=amount,
                status="COMPLETED",
                description=f"Admin deposit of ${amount}",
                completed_at=timezone.now(),
            )

        return Response(
            {
                "message": f"Added ${amount} to {user.username}'s wallet",
                "new_balance": str(wallet.balance),
            },
            status=status.HTTP_200_OK,
        )

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except (ValueError, TypeError):
        return Response({"error": "Invalid amount"}, status=status.HTTP_400_BAD_REQUEST)
