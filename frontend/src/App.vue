<script setup lang="ts">
import { inject, ref, watch } from 'vue'
    import { useRouter } from 'vue-router'
    
    const loggedIn = inject('loggedIn') as any
    const currentUser = ref(JSON.parse(localStorage.getItem('user') || 'null'))
    
    const router = useRouter()
    
    function handleLogin() {
        currentUser.value = JSON.parse(localStorage.getItem('user') || 'null')
        loggedIn.value = true
        router.push('/social')
    }
    
    function handleLogout() {
        localStorage.removeItem('user')
        currentUser.value = null
        loggedIn.value = false
        router.push('/login')
    }
</script>

<template>
    <nav>
        <div class="nav-left">
            <span v-if="loggedIn" class="user-name">👤 {{ currentUser.username }}</span>
        </div>
        <div class="nav-right">
            <router-link v-if="!loggedIn" to="/login">Login</router-link>
            <router-link v-if="!loggedIn" to="/create-account">Create Account</router-link>
            <router-link v-if="!loggedIn" to="/forgot-password">Forgot Password</router-link>
            <router-link v-if="loggedIn" to="/social">Social</router-link>
            <router-link v-if="loggedIn" to="/logout">Logout</router-link>
        </div>
    </nav>
    <router-view v-slot="{ Component }" :onLogin="handleLogin" :onLogout="handleLogout">
        <component :is="Component" :onLogin="handleLogin" :onLogout="handleLogout" />
    </router-view>
</template>

<style>
    @import './style/nav.css';
</style>