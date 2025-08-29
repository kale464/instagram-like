<script setup lang="ts">
    import { ref, watch } from 'vue'
    import { useRoute, useRouter } from 'vue-router'

    const API_URL = window.location.hostname == "localhost" ? "http://localhost:5000" : import.meta.env.VITE_API_URL

    const router = useRouter()
    const existingAccount = ref(false)
    const username = ref('')
    const email = ref('')
    const password = ref('')
    const props = defineProps<{ onLogin: () => void; onLogout: () => void }>()
    const route = useRoute()
    const loading = ref(false)
    const error = ref<Error | null>(null)
    const users = ref<any[]>([])
    const message = ref('')

    watch(() => route.params.id, fetchUsers, { immediate: true })
    
    function submit(e: Event) {
        e.preventDefault()
        const matchedEmail = users.value.find(
            user => user.email === email.value
        )
        const matchedUsername = users.value.find(
            user => user.username === username.value
        )
        if (matchedEmail && matchedUsername) {
            existingAccount.value = true
            message.value = 'An account with this email and username already exists.'
        } else if (matchedUsername) {
            existingAccount.value = true
            message.value = 'An account with this username already exists.'
        } else if (matchedEmail) {
            existingAccount.value = true
            message.value = 'An account with this email already exists.'
        } else {
            existingAccount.value = false
            createUser(username.value, email.value, password.value)
            router.push('/login')
        }
    }

    async function createUser(username: string, email: string, password: string) {
        try {
            const response = await fetch(`${API_URL}/user`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            })
            if (!response.ok) throw new Error('Failed to create user')
            const createdUser = await response.json()
            localStorage.setItem('user', JSON.stringify(createdUser))
            existingAccount.value = false
            props.onLogin()
        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while creating your account.'
            existingAccount.value = true
        }
    }

    async function fetchUsers() {
        loading.value = true
        try {
            const response = await fetch(`${API_URL}/user`)
            if (!response.ok) throw new Error('Network response was not ok')
            users.value = await response.json()
        } catch (err) {
            error.value = err as Error
        } finally {
            loading.value = false
        }
    }
</script>

<template>
    <form class="login" @submit="submit">
        <input type="text" placeholder="Username" v-model="username" />
        <input type="email" placeholder="Email" v-model="email" />
        <input type="password" placeholder="Password" v-model="password" />
        <button type="submit">Create Account</button>
        <div v-if="existingAccount" class="error">
            <p>{{ message }}</p>
        </div>
    </form>
</template>

<style>
    @import '../style/login.css';
</style>