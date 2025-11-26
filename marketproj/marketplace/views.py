from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.db import transaction

from django.utils import timezone
from decimal import Decimal

from .models import Asset, Wallet, AssetOwnership, Transaction, InvestmentGroup, GroupMember, GroupMessage
from .utils import (
    AssetSerializer,
    WalletSerializer,
    AssetOwnershipSerializer,
    TransactionSerializer,
    InvestmentGroupSerializer,
    GroupMemberSerializer,
    GroupMessageSerializer,
    GroupCreationSerializer,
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


# ============ GROUP ENDPOINTS ============

@api_view(["POST"])
@jwt_required
def create_group(request):
    """Create a new investment group"""
    user = request.user  # JWT decorator already authenticated and set request.user
    if not user:
        return Response(
            {"error": "Invalid authentication"}, status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        with transaction.atomic():
            property_id = request.data.get("property_id")
            property_obj = Asset.objects.get(id=property_id)

            shares_to_take_str = request.data.get("shares_to_take", "0")
            shares_to_take = int(float(shares_to_take_str)) if shares_to_take_str else 0

            # Validate shares
            if shares_to_take <= 0:
                return Response({"error": "You must take at least 1 share"}, status=status.HTTP_400_BAD_REQUEST)

            if shares_to_take >= property_obj.total_shares:
                return Response({"error": "You cannot take all available shares"}, status=status.HTTP_400_BAD_REQUEST)

            # Create the group
            group = InvestmentGroup.objects.create(
                title=request.data.get("title"),
                description=request.data.get("description"),
                property=property_obj,
                creator=user,
                total_amount=property_obj.total_price,
                creator_shares=shares_to_take,
                total_shares_needed=property_obj.total_shares,
                shares_filled=shares_to_take,
                price_per_share=property_obj.price_per_share,
            )

            # Calculate investment amount
            investment_amount = Decimal(shares_to_take) * property_obj.price_per_share

            # Create pending transaction for group investment
            pending_transaction = Transaction.objects.create(
                user=user,
                transaction_type="GROUP_INVESTMENT",
                amount=investment_amount,
                status="PENDING",
                investment_group=group,
                shares_quantity=shares_to_take,
                description=f"Investment in group '{group.title}' for {shares_to_take} shares",
                reference_id=f"group_{group.id}_creator"
            )

            # Add creator as a member with pending payment status
            GroupMember.objects.create(
                group=group,
                user=user,
                shares_committed=shares_to_take,
                amount_paid=Decimal(0),  # Not paid yet
                status="PENDING_PAYMENT"
            )

        serializer = InvestmentGroupSerializer(group)
        print(f"Group created successfully: {group.title} with status: {group.status}")
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except Asset.DoesNotExist:
        return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
    except ValueError as e:
        print(f"Value error in create_group: {e}")
        return Response({"error": "Invalid shares value"}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        print(f"Unexpected error in create_group: {e}")
        import traceback
        traceback.print_exc()
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["GET"])
@jwt_required
def get_my_groups(request):
    """Get user's investment groups"""
    user = request.user

    groups = InvestmentGroup.objects.filter(
        members__user=user
    ).distinct().order_by("-created_at")

    print(f"get_my_groups for user {user.username}: found {len(groups)} groups")
    for group in groups:
        members_data = []
        for member in group.members.all():
            members_data.append({
                'user_id': member.user.id,
                'status': member.status,
                'username': member.user.username
            })
        print(f"Group '{group.title}': members = {members_data}")

    serializer = InvestmentGroupSerializer(groups, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def get_property_groups(request, property_id):
    """Get active groups for a specific property"""
    try:
        groups = InvestmentGroup.objects.filter(
            property_id=property_id,
            status="ACTIVE"
        ).order_by("-created_at")

        serializer = InvestmentGroupSerializer(groups, many=True)
        return Response(serializer.data)

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@jwt_required
def join_group(request, group_id):
    """Join an investment group"""
    user = request.user

    try:
        group = InvestmentGroup.objects.get(id=group_id)

        shares_to_commit = min(10, group.shares_remaining())
        investment_amount = Decimal(shares_to_commit) * group.price_per_share

        # Create pending transaction for group investment
        pending_transaction = Transaction.objects.create(
            user=user,
            transaction_type="GROUP_INVESTMENT",
            amount=investment_amount,
            status="PENDING",
            investment_group=group,
            shares_quantity=shares_to_commit,
            description=f"Investment in group '{group.title}' for {shares_to_commit} shares",
            reference_id=f"group_{group.id}_join"
        )

        member = GroupMember.objects.create(
            group=group,
            user=user,
            shares_committed=shares_to_commit,
            status="PENDING_PAYMENT"
        )

        # Don't update shares_filled until payment is approved
        # group.shares_filled += shares_to_commit
        # group.save()

        serializer = GroupMemberSerializer(member)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except InvestmentGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["GET"])
@jwt_required
def get_group_messages(request, group_id):
    """Get messages for a group"""
    user = request.user

    try:
        group = InvestmentGroup.objects.get(id=group_id)

        is_member = GroupMember.objects.filter(
            group=group,
            user=user,
            status="ACTIVE"
        ).exists()

        if not is_member:
            return Response(
                {"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN
            )

        # Get messages, excluding deleted ones
        messages = GroupMessage.objects.filter(
            group=group,
            is_deleted_for_everyone=False  # Exclude messages deleted for everyone
        ).exclude(
            deleted_for_users=user  # Exclude messages deleted for this user
        ).order_by("sent_at")
        
        serializer = GroupMessageSerializer(messages, many=True)
        
        # Add is_own field to each message
        messages_data = serializer.data
        for msg in messages_data:
            msg['is_own'] = (msg['sender'] == user.id)
        
        return Response(messages_data)

    except InvestmentGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["POST"])
@jwt_required
def send_group_message(request, group_id):
    """Send a message to a group"""
    user = request.user

    try:
        group = InvestmentGroup.objects.get(id=group_id)

        is_member = GroupMember.objects.filter(
            group=group,
            user=user,
            status="ACTIVE"
        ).exists()

        if not is_member:
            return Response(
                {"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN
            )

        message = GroupMessage.objects.create(
            group=group,
            sender=user,
            message=request.data.get("message", "").strip()
        )

        serializer = GroupMessageSerializer(message)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except InvestmentGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["DELETE"])
@jwt_required
def delete_message(request, group_id, message_id):
    """Delete a message - for me or for everyone"""
    user = request.user
    delete_type = request.query_params.get("type", "me")  # 'me' or 'everyone'

    try:
        group = InvestmentGroup.objects.get(id=group_id)
        message = GroupMessage.objects.get(id=message_id, group=group)

        # Check if user is a member
        is_member = GroupMember.objects.filter(
            group=group,
            user=user,
            status="ACTIVE"
        ).exists()

        if not is_member:
            return Response(
                {"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN
            )

        if delete_type == "everyone":
            # Only sender can delete for everyone
            if message.sender != user:
                return Response(
                    {"error": "Only the sender can delete for everyone"},
                    status=status.HTTP_403_FORBIDDEN
                )
            message.is_deleted_for_everyone = True
            message.save()
            return Response({"success": True, "message": "Message deleted for everyone"})
        else:
            # Delete for me only
            message.deleted_for_users.add(user)
            return Response({"success": True, "message": "Message deleted for you"})

    except InvestmentGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)
    except GroupMessage.DoesNotExist:
        return Response({"error": "Message not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["POST"])
@jwt_required
def clear_chat(request, group_id):
    """Clear all messages for the current user"""
    user = request.user

    try:
        group = InvestmentGroup.objects.get(id=group_id)

        # Check if user is a member
        is_member = GroupMember.objects.filter(
            group=group,
            user=user,
            status="ACTIVE"
        ).exists()

        if not is_member:
            return Response(
                {"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN
            )

        # Add all messages to user's hidden messages
        messages = GroupMessage.objects.filter(group=group)
        for message in messages:
            message.deleted_for_users.add(user)

        return Response({"success": True, "message": "Chat cleared for you"})

    except InvestmentGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)


# ============ TRANSACTION APPROVAL ENDPOINTS ============

@api_view(["POST"])
@jwt_required
def approve_transaction(request, transaction_id):
    """Approve a pending transaction"""
    user = request.user
    print(f"Approving transaction {transaction_id} for user {user.username}")

    try:
        pending_transaction = Transaction.objects.get(id=transaction_id, user=user, status="PENDING")
        print(f"Found transaction: {pending_transaction}, type: {pending_transaction.transaction_type}")

        with transaction.atomic():
            if pending_transaction.transaction_type == "GROUP_INVESTMENT" and pending_transaction.investment_group:
                # Update transaction status
                pending_transaction.status = "COMPLETED"
                pending_transaction.completed_at = timezone.now()
                pending_transaction.save()

                # Update group member status to ACTIVE
                try:
                    group_member = GroupMember.objects.get(
                        group=pending_transaction.investment_group,
                        user=user,
                        status="PENDING_PAYMENT"
                    )
                    print(f"Found group member: {group_member}, current status: {group_member.status}")
                    group_member.status = "ACTIVE"
                    group_member.amount_paid = pending_transaction.amount
                    group_member.save()
                    print(f"Updated group member status to: {group_member.status}")
                except GroupMember.DoesNotExist:
                    print(f"No PENDING_PAYMENT member found for user {user} in group {pending_transaction.investment_group}")
                    return Response({"error": "Group membership not found"}, status=status.HTTP_404_NOT_FOUND)

                # Update group's filled shares
                pending_transaction.investment_group.shares_filled += pending_transaction.shares_quantity
                pending_transaction.investment_group.save()

                # Check if group is now fully funded
                if pending_transaction.investment_group.shares_filled >= pending_transaction.investment_group.total_shares_needed:
                    pending_transaction.investment_group.status = "FUNDED"
                    pending_transaction.investment_group.save()

            return Response({"success": True, "message": "Transaction approved successfully"})

    except Transaction.DoesNotExist:
        return Response({"error": "Transaction not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@jwt_required
def decline_transaction(request, transaction_id):
    """Decline a pending transaction"""
    user = request.user

    try:
        pending_transaction = Transaction.objects.get(id=transaction_id, user=user, status="PENDING")

        with transaction.atomic():
            # Update transaction status
            pending_transaction.status = "CANCELLED"
            pending_transaction.save()

            if pending_transaction.transaction_type == "GROUP_INVESTMENT" and pending_transaction.investment_group:
                # Remove the group member
                GroupMember.objects.filter(
                    group=pending_transaction.investment_group,
                    user=user,
                    status="PENDING_PAYMENT"
                ).delete()

        return Response({"success": True, "message": "Transaction declined successfully"})

    except Transaction.DoesNotExist:
        return Response({"error": "Transaction not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
