from rest_framework import serializers
from .models import Asset, Wallet, AssetOwnership, Transaction
from users.models import User


class AssetSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(
        source="created_by.username", read_only=True
    )
    completion_percentage = serializers.ReadOnlyField()
    price_per_share = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False
    )
    shares_available = serializers.IntegerField(required=False)

    class Meta:
        model = Asset
        fields = [
            "id",
            "title",
            "description",
            "address",
            "asset_type",
            "bedrooms",
            "bathrooms",
            "sqft",
            "property_type",
            "total_price",
            "price_per_share",
            "total_shares",
            "shares_available",
            "shares_sold",
            "completion_percentage",
            "status",
            "created_by",
            "created_by_username",
            "property_image",
            "title_document",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "shares_sold",
            "completion_percentage",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def create(self, validated_data):
        # Calculate price per share automatically
        if "price_per_share" not in validated_data:
            validated_data["price_per_share"] = (
                validated_data["total_price"] / validated_data["total_shares"]
            )

        # Set shares_available to total_shares initially
        if "shares_available" not in validated_data:
            validated_data["shares_available"] = validated_data["total_shares"]

        return super().create(validated_data)


class WalletSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Wallet
        fields = ["id", "user", "username", "balance", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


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
        read_only_fields = ["id", "ownership_percentage", "purchased_at", "updated_at"]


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
        read_only_fields = ["id", "created_at"]
