from django.db import models
from users.models import User


class Asset(models.Model):
    ASSET_STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("SOLD_OUT", "Sold Out"),
        ("PENDING", "Pending Approval"),
        ("INACTIVE", "Inactive"),
    ]

    ASSET_TYPE_CHOICES = [
        ("REAL_ESTATE", "Real Estate"),
        ("ART", "Art"),
        ("COLLECTIBLES", "Collectibles"),
        ("LUXURY_GOODS", "Luxury Goods"),
        ("OTHER", "Other"),
    ]

    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    description = models.TextField()
    address = models.CharField(max_length=300, blank=True, null=True)
    asset_type = models.CharField(
        max_length=20, choices=ASSET_TYPE_CHOICES, default="REAL_ESTATE"
    )
    total_price = models.DecimalField(max_digits=15, decimal_places=2)
    price_per_share = models.DecimalField(max_digits=10, decimal_places=2)
    total_shares = models.IntegerField()
    shares_available = models.IntegerField()
    shares_sold = models.IntegerField(default=0)

    # Asset owner/creator
    created_by = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="created_assets"
    )

    # Status
    status = models.CharField(
        max_length=20, choices=ASSET_STATUS_CHOICES, default="PENDING"
    )

    # Property details (JSON field for flexible property information)
    property_details = models.JSONField(blank=True, null=True, default=dict)

    # Images and documents
    property_image = models.CharField(
        max_length=500, blank=True, null=True
    )  # URL or file path
    title_document = models.CharField(
        max_length=500, blank=True, null=True
    )  # URL or file path

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - ${self.total_price}"

    @property
    def completion_percentage(self):
        if self.total_shares == 0:
            return 0
        return (self.shares_sold / self.total_shares) * 100

    def get_object(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "address": self.address,
            "asset_type": self.asset_type,
            "total_price": str(self.total_price),
            "price_per_share": str(self.price_per_share),
            "total_shares": self.total_shares,
            "shares_available": self.shares_available,
            "shares_sold": self.shares_sold,
            "completion_percentage": self.completion_percentage,
            "status": self.status,
            "property_details": self.property_details,
            "created_by": self.created_by.username,
            "created_by_username": self.created_by.username,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }


class InvestmentGroup(models.Model):
    GROUP_STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("FUNDED", "Funded"),
        ("CLOSED", "Closed"),
        ("CANCELLED", "Cancelled"),
    ]

    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    description = models.TextField()

    # Associated property
    property = models.ForeignKey('Asset', on_delete=models.CASCADE, related_name="investment_groups")

    # Group creator and financial details
    creator = models.ForeignKey(User, on_delete=models.CASCADE, related_name="created_groups")
    total_amount = models.DecimalField(max_digits=15, decimal_places=2)  # Property total value
    creator_shares = models.IntegerField()  # How many shares creator is taking
    total_shares_needed = models.IntegerField()  # Total shares needed to buy property
    shares_filled = models.IntegerField(default=0)  # How many shares have been committed
    price_per_share = models.DecimalField(max_digits=10, decimal_places=2)

    # Status and dates
    status = models.CharField(max_length=20, choices=GROUP_STATUS_CHOICES, default="ACTIVE")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

    def shares_remaining(self):
        return self.total_shares_needed - self.shares_filled

    def funding_percentage(self):
        if self.total_shares_needed == 0:
            return 0
        return (self.shares_filled / self.total_shares_needed) * 100


class GroupMember(models.Model):
    MEMBER_STATUS_CHOICES = [
        ("PENDING_PAYMENT", "Pending Payment"),
        ("ACTIVE", "Active"),
        ("INACTIVE", "Inactive"),
    ]

    id = models.AutoField(primary_key=True)
    group = models.ForeignKey('InvestmentGroup', on_delete=models.CASCADE, related_name="members")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="group_memberships")
    shares_committed = models.IntegerField()
    amount_paid = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=MEMBER_STATUS_CHOICES, default="PENDING_PAYMENT")
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [('group', 'user')]  # One user can join only one group per property

    def __str__(self):
        return f"{self.user.username} in {self.group.title}"


class GroupMessage(models.Model):
    id = models.AutoField(primary_key=True)
    group = models.ForeignKey('InvestmentGroup', on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_messages")
    message = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)
    is_deleted_for_everyone = models.BooleanField(default=False)
    deleted_for_users = models.ManyToManyField(User, blank=True, related_name="hidden_messages")

    def __str__(self):
        return f"{self.sender.username}: {self.message[:50]}"


class Wallet(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="wallet")
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Wallet - ${self.balance}"

    def get_object(self):
        return {
            "id": self.id,
            "user_id": self.user.id,
            "username": self.user.username,
            "balance": str(self.balance),
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }


class AssetOwnership(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="asset_ownerships"
    )
    asset = models.ForeignKey(
        Asset, on_delete=models.CASCADE, related_name="ownerships"
    )
    shares_owned = models.IntegerField()
    purchase_price_per_share = models.DecimalField(max_digits=10, decimal_places=2)
    total_investment = models.DecimalField(max_digits=15, decimal_places=2)

    # Timestamps
    purchased_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "asset")  # One ownership record per user per asset

    def __str__(self):
        return f"{self.user.username} owns {self.shares_owned} shares of {self.asset.title}"

    @property
    def ownership_percentage(self):
        if self.asset.total_shares == 0:
            return 0
        return (self.shares_owned / self.asset.total_shares) * 100

    def get_object(self):
        return {
            "id": self.id,
            "user_id": self.user.id,
            "username": self.user.username,
            "asset_id": self.asset.id,
            "asset_title": self.asset.title,
            "shares_owned": self.shares_owned,
            "purchase_price_per_share": str(self.purchase_price_per_share),
            "total_investment": str(self.total_investment),
            "ownership_percentage": self.ownership_percentage,
            "purchased_at": self.purchased_at,
            "updated_at": self.updated_at,
        }


class Transaction(models.Model):
    TRANSACTION_TYPE_CHOICES = [
        ("DEPOSIT", "Deposit"),
        ("WITHDRAWAL", "Withdrawal"),
        ("ASSET_PURCHASE", "Asset Purchase"),
        ("ASSET_SALE", "Asset Sale"),
        ("TRANSFER", "Transfer"),
        ("GROUP_INVESTMENT", "Group Investment"),
    ]

    TRANSACTION_STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("COMPLETED", "Completed"),
        ("FAILED", "Failed"),
        ("CANCELLED", "Cancelled"),
    ]

    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="transactions"
    )
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    status = models.CharField(
        max_length=20, choices=TRANSACTION_STATUS_CHOICES, default="PENDING"
    )

    # Optional: related asset for asset transactions
    asset = models.ForeignKey(
        Asset,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
    )
    shares_quantity = models.IntegerField(
        null=True, blank=True
    )  # For asset transactions

    # Optional: related group for group investment transactions
    investment_group = models.ForeignKey(
        'InvestmentGroup',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
    )

    # Additional details
    description = models.TextField(blank=True, null=True)
    reference_id = models.CharField(max_length=100, blank=True, null=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.transaction_type} - ${self.amount}"

    def get_object(self):
        result = {
            "id": self.id,
            "user_id": self.user.id,
            "username": self.user.username,
            "transaction_type": self.transaction_type,
            "amount": str(self.amount),
            "status": self.status,
            "description": self.description,
            "reference_id": self.reference_id,
            "created_at": self.created_at,
            "completed_at": self.completed_at,
        }

        if self.asset:
            result.update(
                {
                    "asset_id": self.asset.id,
                    "asset_title": self.asset.title,
                    "shares_quantity": self.shares_quantity,
                }
            )

        return result
