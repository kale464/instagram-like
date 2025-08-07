<script setup lang="ts">
    const props = defineProps<{ onLogout: () => void }>()
    localStorage.removeItem('user')
    props.onLogout()
</script>

<template>
    <div>Logging out...</div>
</template>