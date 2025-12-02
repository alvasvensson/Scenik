<template>
  <nav class = "nav">
      <router-link to="/login">Login</router-link>
      <router-link to="/discovery">Discovery</router-link>
      <a @click="logout" href="#">Logout</a>
  </nav>
</template>

<script setup>
function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  window.location.href = '/login'
}
</script>

<style>
.nav {
    background-color: #c7d8ff;
    justify-content: center;
    display: flex;
    gap: 20px;
}
</style>
