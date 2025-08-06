<script setup lang="ts">
    const props = defineProps<{ onLogout: () => void }>()
    props.onLogout()
</script>

<template>
    <div>Logging out...</div>
</template>