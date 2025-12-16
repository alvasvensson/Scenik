<template>
  <nav class = "nav">
    <div class="menu-container">
      <span class="menu-label">Menu</span>

      <div class="dropdown-menu">
        <router-link to="/login" class="menu-item">Login</router-link>
        <router-link to="/" class="menu-item">Discovery</router-link>
        <button class="menu-item logout"  @click="logout">Logout</button>
        <router-link to="/account" class="menu-item">My Account</router-link>
        <router-link to="/create-post" class="menu-item">Create Post</router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { logOutUser } from '../Api'
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('token')
    localStorage.removeItem('isAdmin')
    localStorage.removeItem('userId')
    logOutUser()
    window.location.href = '/login'
  }
}
</script>

<style scoped>
.nav {
    justify-content: flex-end;
    display: flex;
    align-items: center;
    padding: 0 20px;
}

.menu-container {
  position: relative;
  display: inline-block;
  cursor: pointer;
}

.menu-label {
  font-weight: bold;
  padding: 10px;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  display: none;
  min-width: 150px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  z-index: 100;
}

.menu-container:hover .dropdown-menu {
  display: block;
}

.menu-item {
  display: block;
  padding: 12px;
  text-decoration: none;
  color: #333;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
}

.menu-item:hover {
  background: #f0f4ff;
}

.logout {
  color: red;
}

</style>
