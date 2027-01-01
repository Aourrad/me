<script setup lang="ts">
const motionKey = useReducedMotionKey()
</script>

<template>
  <div>
    <SiteHead />
    <NuxtLayout :key="motionKey">
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
