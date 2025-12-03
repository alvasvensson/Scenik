<template>
  <nav class = "nav">
      <router-link to="/login">Login</router-link>
      <router-link to="/discovery">Discovery</router-link>
      <button class="logout-btn" @click="logout">Logout</button>
  </nav>
</template>

<script setup>
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    window.location.href = '/login'
  }
}
</script>

<style>
.nav {
    background-color: #c7d8ff;
    justify-content: center;
    display: flex;
    gap: 20px;
}

.logout-btn {
  width: 10%
}
</style>
