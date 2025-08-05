<script setup lang="ts">
import { ref } from 'vue'
const username = ref('')
const email = ref('')
const password = ref('')
const props = defineProps<{ onLogin: () => void }>()

function submit(e: Event) {
    e.preventDefault()
    props.onLogin()
}
</script>

<template>
    <form @submit="submit">
        <input type="text" placeholder="Username" v-model="username" />
        <input type="email" placeholder="Email" v-model="email" />
        <input type="password" placeholder="Password" v-model="password" />
        <button type="submit">Create Account</button>
    </form>
</template>