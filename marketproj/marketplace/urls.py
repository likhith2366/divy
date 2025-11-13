from django.urls import path
from . import views

urlpatterns = [
    # Asset endpoints
    path('assets/create', views.create_asset, name='create_asset'),
    path('assets/list', views.list_assets, name='list_assets'),
    path('assets/get/<int:asset_id>', views.get_asset, name='get_asset'),
    path('assets/update/<int:asset_id>', views.update_asset, name='update_asset'),
    path('assets/approve/<int:asset_id>', views.approve_asset, name='approve_asset'),
    
    # Wallet endpoints
    path('wallet/get', views.get_wallet, name='get_wallet'),
    path('wallet/deposit', views.deposit_funds, name='deposit_funds'),
    path('wallet/withdraw', views.withdraw_funds, name='withdraw_funds'),
    
    # Trading endpoints
    path('trading/buy', views.buy_shares, name='buy_shares'),
    path('trading/sell', views.sell_shares, name='sell_shares'),
    
    # Portfolio endpoints
    path('portfolio/get', views.get_user_portfolio, name='get_user_portfolio'),
    path('transactions/get', views.get_user_transactions, name='get_user_transactions'),
]
