<template>
  <div id="app">
    <Navigation></Navigation>
    <!-- Render the content of the current page view -->
    <router-view v-slot="{ Component }">
      <keep-alive include="Discovery">
        <component :is="Component" />
      </keep-alive>
    </router-view>
  </div>
</template>

<script setup>
import Navigation from './views/Navigation.vue'
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap');
#app {
  font-family: 'Lato', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #444;
}
</style>
