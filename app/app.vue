<script setup lang="ts">
const motionKey = useReducedMotionKey()
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout :key="motionKey">
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
