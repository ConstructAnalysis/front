<script setup>
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
</script>

<template>
  <a href="#main-content" class="skip-link">Перейти к содержимому</a>
  <Header />
  <main id="main-content" class="main" tabindex="-1">
    <router-view />
  </main>
  <Footer />
</template>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.main {
  flex: 1;
  margin-bottom: 60px;
  margin-top: 40px;
  outline: none;
}

@media (max-width: 767px) {
  .main {
    margin-top: 24px;
    margin-bottom: 32px;
  }
}
</style>
