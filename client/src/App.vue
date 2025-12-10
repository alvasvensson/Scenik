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
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #002e5c;
}
</style>
