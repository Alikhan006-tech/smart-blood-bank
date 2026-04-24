<template>
  <component :is="layout">
    <router-view />
  </component>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const layout = computed(() => {
  // Default to 'DefaultLayout' if no meta.layout is set
  return route.meta?.layout === 'auth' ? 'AuthLayout' : 'DefaultLayout'
})
</script>