<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const loggedIn = ref(false)
const router = useRouter()

function handleLogin() {
    loggedIn.value = true
    router.push('/logout')
}

function handleLogout() {
    loggedIn.value = false
    router.push('/login')
}
</script>

<template>
    <nav>
        <router-link v-if="!loggedIn" to="/login">Login</router-link>
        <router-link v-if="!loggedIn" to="/create-account">Create Account</router-link>
        <router-link v-if="loggedIn" to="/logout">Logout</router-link>
    </nav>
    <router-view v-slot="{ Component }" :loggedIn="loggedIn" :onLogin="handleLogin" :onLogout="handleLogout">
        <component :is="Component" :onLogin="handleLogin" :onLogout="handleLogout" />
    </router-view>
</template>