from rest_framework import serializers
from users.models import User
from marketplace.models import Asset, Wallet, Transaction, AssetOwnership


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "phone",
            "role",
            "is_admin",
            "created_at",
            "modified_at",
        ]
        extra_kwargs = {"password": {"write_only": True}}


class AssetSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(
        source="created_by.username", read_only=True
    )
    completion_percentage = serializers.ReadOnlyField()

    class Meta:
        model = Asset
        fields = [
            "id",
            "title",
            "description",
            "address",
            "asset_type",
            "total_price",
            "price_per_share",
            "total_shares",
            "shares_available",
            "shares_sold",
            "bedrooms",
            "bathrooms",
            "sqft",
            "property_type",
            "status",
            "property_image",
            "title_document",
            "created_by",
            "created_by_username",
            "completion_percentage",
            "created_at",
            "updated_at",
        ]


class WalletSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Wallet
        fields = ["id", "user", "username", "balance", "created_at", "updated_at"]


class TransactionSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    asset_title = serializers.CharField(source="asset.title", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "user",
            "username",
            "transaction_type",
            "amount",
            "status",
            "asset",
            "asset_title",
            "shares_quantity",
            "description",
            "reference_id",
            "created_at",
            "completed_at",
        ]


class AssetOwnershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    asset_title = serializers.CharField(source="asset.title", read_only=True)
    ownership_percentage = serializers.ReadOnlyField()

    class Meta:
        model = AssetOwnership
        fields = [
            "id",
            "user",
            "username",
            "asset",
            "asset_title",
            "shares_owned",
            "purchase_price_per_share",
            "total_investment",
            "ownership_percentage",
            "purchased_at",
            "updated_at",
        ]
