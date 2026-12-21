<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

defineOptions({ name: 'Redirect' })

const route = useRoute()
const router = useRouter()

const pathParam = route.params.path
const rawPath = Array.isArray(pathParam) ? pathParam.join('/') : String(pathParam || '')
void router.replace({ path: '/' + rawPath, query: route.query })
</script>

<template>
  <div class="redirect-view" />
</template>

<style scoped>
.redirect-view {
  min-height: 200px;
}
</style>
