from django.contrib import admin
from .models import Asset, Wallet, AssetOwnership, Transaction


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "asset_type",
        "total_price",
        "shares_sold",
        "shares_available",
        "status",
        "created_by",
        "created_at",
    ]
    list_filter = ["asset_type", "status", "created_at"]
    search_fields = ["title", "description", "address"]
    readonly_fields = ["shares_sold", "created_at", "updated_at"]


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = ["user", "balance", "created_at", "updated_at"]
    search_fields = ["user__username", "user__email"]
    readonly_fields = ["created_at", "updated_at"]


@admin.register(AssetOwnership)
class AssetOwnershipAdmin(admin.ModelAdmin):
    list_display = ["user", "asset", "shares_owned", "total_investment", "purchased_at"]
    list_filter = ["purchased_at", "asset__asset_type"]
    search_fields = ["user__username", "asset__title"]
    readonly_fields = ["purchased_at", "updated_at"]


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "transaction_type",
        "amount",
        "status",
        "asset",
        "created_at",
    ]
    list_filter = ["transaction_type", "status", "created_at"]
    search_fields = ["user__username", "asset__title", "reference_id"]
    readonly_fields = ["created_at"]
