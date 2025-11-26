from django.urls import path
from . import views

urlpatterns = [
    # Asset endpoints
    path("assets/create", views.create_asset, name="create_asset"),
    path("assets/list", views.list_assets, name="list_assets"),
    path("assets/get/<int:asset_id>", views.get_asset, name="get_asset"),
    path("assets/update/<int:asset_id>", views.update_asset, name="update_asset"),
    path("assets/approve/<int:asset_id>", views.approve_asset, name="approve_asset"),
    # Group endpoints
    path("groups/create", views.create_group, name="create_group"),
    path("groups/my-groups", views.get_my_groups, name="get_my_groups"),
    path("groups/property/<int:property_id>/active", views.get_property_groups, name="get_property_groups"),
    path("groups/<int:group_id>/join", views.join_group, name="join_group"),
    path("groups/<int:group_id>/messages", views.get_group_messages, name="get_group_messages"),
    path("groups/<int:group_id>/messages/send", views.send_group_message, name="send_group_message"),
    path("groups/<int:group_id>/messages/<int:message_id>/delete", views.delete_message, name="delete_message"),
    path("groups/<int:group_id>/clear-chat", views.clear_chat, name="clear_chat"),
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
    path("transactions/<int:transaction_id>/approve", views.approve_transaction, name="approve_transaction"),
    path("transactions/<int:transaction_id>/decline", views.decline_transaction, name="decline_transaction"),
]
