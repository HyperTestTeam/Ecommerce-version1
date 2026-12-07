from django.urls import path
from .views import signup, login, admin_users_list

urlpatterns = [
    path("register/", signup, name="signup"),
    path("login/", login, name="login"),
    path("admin/users/", admin_users_list, name="admin-users-list"),
]