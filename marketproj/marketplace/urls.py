from django.urls import path
from . import views, admin_views

urlpatterns = [
    # Asset endpoints
    path("assets/create", views.create_asset, name="create_asset"),
    path("assets/list", views.list_assets, name="list_assets"),
    path("assets/get/<int:asset_id>", views.get_asset, name="get_asset"),
    path("assets/update/<int:asset_id>", views.update_asset, name="update_asset"),
    path("assets/approve/<int:asset_id>", views.approve_asset, name="approve_asset"),
    # Wallet endpoints
    path("wallet/get", views.get_wallet, name="get_wallet"),
    path("wallet/deposit", views.deposit_funds, name="deposit_funds"),
    path("wallet/withdraw", views.withdraw_funds, name="withdraw_funds"),
    # Trading endpoints
    path("trading/buy", views.buy_shares, name="buy_shares"),
    path("trading/sell", views.sell_shares, name="sell_shares"),
    # Portfolio endpoints
    path("portfolio/get", views.get_user_portfolio, name="get_user_portfolio"),
    path("transactions/get", views.get_user_transactions, name="get_user_transactions"),
    # Admin endpoints
    path("admin/dashboard", admin_views.admin_dashboard, name="admin_dashboard"),
    path("admin/users", admin_views.admin_get_all_users, name="admin_get_all_users"),
    path("admin/assets", admin_views.admin_get_all_assets, name="admin_get_all_assets"),
    path(
        "admin/assets/pending",
        admin_views.admin_get_pending_assets,
        name="admin_get_pending_assets",
    ),
    path(
        "admin/assets/<int:asset_id>/approve",
        admin_views.admin_approve_asset,
        name="admin_approve_asset",
    ),
    path(
        "admin/assets/<int:asset_id>/reject",
        admin_views.admin_reject_asset,
        name="admin_reject_asset",
    ),
    path(
        "admin/assets/<int:asset_id>/delete",
        admin_views.admin_delete_asset,
        name="admin_delete_asset",
    ),
    path(
        "admin/users/<int:user_id>/role",
        admin_views.admin_update_user_role,
        name="admin_update_user_role",
    ),
    path(
        "admin/users/<int:user_id>/add-funds",
        admin_views.admin_add_wallet_funds,
        name="admin_add_wallet_funds",
    ),
    path(
        "admin/transactions",
        admin_views.admin_get_all_transactions,
        name="admin_get_all_transactions",
    ),
]
