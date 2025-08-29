<script setup lang="ts">
    import { ref, watch } from 'vue'
    import { useRoute } from 'vue-router'

    const API_URL = window.location.hostname == "localhost" ? "http://localhost:5000" : import.meta.env.VITE_API_URL

    const wrongCredentials = ref(false)
    const email = ref('')
    const password = ref('')
    const props = defineProps<{ onLogin: () => void }>()
    const route = useRoute()
    const loading = ref(false)
    const error = ref<Error | null>(null)
    const users = ref<any[]>([])

    watch(() => route.params.id, fetchUsers, { immediate: true })

    function submit(e: Event) {
        e.preventDefault()
        const matchedUser = users.value.find(user => user.email === email.value && user.password === password.value)
        if (matchedUser) {
            wrongCredentials.value = false
            localStorage.setItem('user', JSON.stringify(matchedUser))
            props.onLogin()
        } else {
            wrongCredentials.value = true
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
        <input type="email" placeholder="Email" v-model="email" />
        <input type="password" placeholder="Password" v-model="password" />
        <button type="submit">Login</button>
        <div v-if="wrongCredentials" class="error">Wrong email or password</div>
    </form>
</template>

<style>
    @import '../style/login.css';
</style>