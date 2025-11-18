from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.db import transaction
from django.utils import timezone
from decimal import Decimal

from .models import Asset, Wallet, AssetOwnership, Transaction
from .utils import (
    AssetSerializer,
    WalletSerializer,
    AssetOwnershipSerializer,
    TransactionSerializer,
)
from users.models import User
from userauth.jwtutils import jwt_required, get_user_from_request


# ============ ASSET ENDPOINTS ============


@api_view(["POST"])
@jwt_required
def create_asset(request):
    """Create a new asset listing"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    serializer = AssetSerializer(data=request.data)
    if serializer.is_valid():
        # Set the creator
        serializer.save(created_by=user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def list_assets(request):
    """List all assets with optional status filtering"""
    status_filter = request.GET.get("status")

    if status_filter:
        assets = Asset.objects.filter(status=status_filter).order_by("-created_at")
    else:
        assets = Asset.objects.all().order_by("-created_at")

    serializer = AssetSerializer(assets, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
def get_asset(request, asset_id):
    """Get a specific asset by ID"""
    try:
        asset = Asset.objects.get(id=asset_id)
        serializer = AssetSerializer(asset)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PUT"])
@jwt_required
def update_asset(request, asset_id):
    """Update an asset (only by creator or admin)"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        asset = Asset.objects.get(id=asset_id)

        # Check if user is the creator or admin
        if asset.created_by != user and user.role != 1:
            return Response(
                {"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN
            )

        serializer = AssetSerializer(asset, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)


# ============ WALLET ENDPOINTS ============


@api_view(["GET"])
@jwt_required
def get_wallet(request):
    """Get user's wallet"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    wallet, created = Wallet.objects.get_or_create(user=user)
    serializer = WalletSerializer(wallet)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
@jwt_required
def deposit_funds(request):
    """Deposit funds to user's wallet"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        amount = Decimal(str(request.data.get("amount", 0)))
        if amount <= 0:
            return Response(
                {"error": "Amount must be positive"}, status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # Get or create wallet
            wallet, created = Wallet.objects.get_or_create(user=user)

            # Update balance
            wallet.balance = Decimal(wallet.balance) + Decimal(amount)
            wallet.save()

            # Create transaction record
            Transaction.objects.create(
                user=user,
                transaction_type="DEPOSIT",
                amount=amount,
                status="COMPLETED",
                description=f"Deposit of ${amount}",
                completed_at=timezone.now(),
            )

        serializer = WalletSerializer(wallet)
        return Response(serializer.data, status=status.HTTP_200_OK)

    except ValueError:
        return Response({"error": "Invalid amount"}, status=status.HTTP_400_BAD_REQUEST)
    except TypeError:
        return Response({"error": "Invalid Type"}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@jwt_required
def withdraw_funds(request):
    """Withdraw funds from user's wallet"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        amount = Decimal(str(request.data.get("amount", 0)))
        if amount <= 0:
            return Response(
                {"error": "Amount must be positive"}, status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # Get wallet
            try:
                wallet = Wallet.objects.get(user=user)
            except Wallet.DoesNotExist:
                return Response(
                    {"error": "Wallet not found"}, status=status.HTTP_404_NOT_FOUND
                )

            if wallet.balance < amount:
                return Response(
                    {"error": "Insufficient funds"}, status=status.HTTP_400_BAD_REQUEST
                )

            # Update balance
            wallet.balance -= amount
            wallet.save()

            # Create transaction record
            Transaction.objects.create(
                user=user,
                transaction_type="WITHDRAWAL",
                amount=amount,
                status="COMPLETED",
                description=f"Withdrawal of ${amount}",
                completed_at=timezone.now(),
            )

        serializer = WalletSerializer(wallet)
        return Response(serializer.data, status=status.HTTP_200_OK)

    except (ValueError, TypeError):
        return Response({"error": "Invalid amount"}, status=status.HTTP_400_BAD_REQUEST)


# ============ TRADING ENDPOINTS ============


@api_view(["POST"])
@jwt_required
def buy_shares(request):
    """Buy shares of an asset"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        asset_id = request.data.get("asset_id")
        shares_to_buy = int(request.data.get("shares", 0))

        if shares_to_buy <= 0:
            return Response(
                {"error": "Number of shares must be positive"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            # Get asset
            try:
                asset = Asset.objects.select_for_update().get(id=asset_id)
            except Asset.DoesNotExist:
                return Response(
                    {"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND
                )

            if asset.shares_available < shares_to_buy:
                return Response(
                    {"error": "Not enough shares available"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Calculate total cost
            total_cost = asset.price_per_share * shares_to_buy

            # Get user's wallet
            wallet, created = Wallet.objects.get_or_create(user=user)

            if wallet.balance < total_cost:
                return Response(
                    {"error": "Insufficient funds"}, status=status.HTTP_400_BAD_REQUEST
                )

            # Update wallet balance
            wallet.balance -= total_cost
            wallet.save()

            # Update asset shares
            asset.shares_available -= shares_to_buy
            asset.shares_sold += shares_to_buy

            # Check if asset is sold out
            if asset.shares_available == 0:
                asset.status = "SOLD_OUT"

            asset.save()

            # Create or update ownership
            ownership, created = AssetOwnership.objects.get_or_create(
                user=user,
                asset=asset,
                defaults={
                    "shares_owned": 0,
                    "purchase_price_per_share": asset.price_per_share,
                    "total_investment": 0,
                },
            )

            ownership.shares_owned += shares_to_buy
            ownership.total_investment += total_cost
            # Update average purchase price
            ownership.purchase_price_per_share = (
                ownership.total_investment / ownership.shares_owned
            )
            ownership.save()

            # Create transaction record
            Transaction.objects.create(
                user=user,
                transaction_type="ASSET_PURCHASE",
                amount=total_cost,
                status="COMPLETED",
                asset=asset,
                shares_quantity=shares_to_buy,
                description=f"Purchased {shares_to_buy} shares of {asset.title}",
                completed_at=timezone.now(),
            )

        serializer = AssetOwnershipSerializer(ownership)
        return Response(serializer.data, status=status.HTTP_200_OK)

    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid input data"}, status=status.HTTP_400_BAD_REQUEST
        )


@api_view(["POST"])
@jwt_required
def sell_shares(request):
    """Sell shares of an asset"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        asset_id = request.data.get("asset_id")
        shares_to_sell = int(request.data.get("shares", 0))

        if shares_to_sell <= 0:
            return Response(
                {"error": "Number of shares must be positive"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            # Get asset
            try:
                asset = Asset.objects.select_for_update().get(id=asset_id)
            except Asset.DoesNotExist:
                return Response(
                    {"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND
                )

            # Get user's ownership
            try:
                ownership = AssetOwnership.objects.get(user=user, asset=asset)
            except AssetOwnership.DoesNotExist:
                return Response(
                    {"error": "You don't own shares of this asset"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if ownership.shares_owned < shares_to_sell:
                return Response(
                    {"error": "You don't have enough shares to sell"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Calculate sale proceeds (using current market price)
            sale_proceeds = asset.price_per_share * shares_to_sell

            # Get user's wallet
            wallet, created = Wallet.objects.get_or_create(user=user)

            # Update wallet balance
            wallet.balance += sale_proceeds
            wallet.save()

            # Update asset shares (make them available again)
            asset.shares_available += shares_to_sell
            asset.shares_sold -= shares_to_sell

            # Update status if it was sold out
            if asset.status == "SOLD_OUT":
                asset.status = "ACTIVE"

            asset.save()

            # Update ownership
            ownership.shares_owned -= shares_to_sell
            ownership.total_investment -= (
                ownership.purchase_price_per_share * shares_to_sell
            )

            if ownership.shares_owned == 0:
                ownership.delete()
            else:
                ownership.save()

            # Create transaction record
            Transaction.objects.create(
                user=user,
                transaction_type="ASSET_SALE",
                amount=sale_proceeds,
                status="COMPLETED",
                asset=asset,
                shares_quantity=shares_to_sell,
                description=f"Sold {shares_to_sell} shares of {asset.title}",
                completed_at=timezone.now(),
            )

        if ownership.shares_owned > 0:
            serializer = AssetOwnershipSerializer(ownership)
            return Response(serializer.data, status=status.HTTP_200_OK)
        else:
            return Response(
                {"message": "All shares sold successfully"}, status=status.HTTP_200_OK
            )

    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid input data"}, status=status.HTTP_400_BAD_REQUEST
        )


# ============ PORTFOLIO ENDPOINTS ============


@api_view(["GET"])
@jwt_required
def get_user_portfolio(request):
    """Get user's asset portfolio"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    ownerships = AssetOwnership.objects.filter(user=user).select_related("asset")
    serializer = AssetOwnershipSerializer(ownerships, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@jwt_required
def get_user_transactions(request):
    """Get user's transaction history"""
    user = get_user_from_request(request)
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    transactions = Transaction.objects.filter(user=user).order_by("-created_at")
    serializer = TransactionSerializer(transactions, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


# ============ ADMIN ENDPOINTS ============


@api_view(["PUT"])
@jwt_required
def approve_asset(request, asset_id):
    """Approve an asset (admin only)"""
    user = get_user_from_request(request)
    if not user or user.role != 1:
        return Response(
            {"error": "Admin access required"}, status=status.HTTP_403_FORBIDDEN
        )

    try:
        asset = Asset.objects.get(id=asset_id)
        asset.status = "ACTIVE"
        asset.save()

        serializer = AssetSerializer(asset)
        return Response(serializer.data, status=status.HTTP_200_OK)

    except Asset.DoesNotExist:
        return Response({"error": "Asset not found"}, status=status.HTTP_404_NOT_FOUND)
