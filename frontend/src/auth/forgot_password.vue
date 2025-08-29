<script setup lang="ts">
    import { ref } from 'vue'

    const API_URL = window.location.hostname == "localhost" ? "http://localhost:5000" : import.meta.env.VITE_API_URL

    const email = ref('')
    const recoveryCode = ref('')
    const newPassword = ref('')
    const step = ref<'email' | 'code' | 'reset'>('email')
    const sentCode = ref('')
    const error = ref('')
    const success = ref(false)
    const users = ref<any[]>([])

    function submitForm(e: Event) {
        if (step.value === 'email') return handleEmailSubmit(e)
        if (step.value === 'code') return handleCodeSubmit(e)
        if (step.value === 'reset') return handlePasswordReset(e)
    }

    async function fetchUsers() {
        try {
            const response = await fetch(`${API_URL}/user`)
            if (!response.ok) throw new Error('Failed to fetch users')
            users.value = await response.json()
        } catch (err) {
            error.value = 'Error fetching users.'
        }
    }

    function generateCode(length = 6) {
        return Math.floor(100000 + Math.random() * 900000).toString()
    }

    async function handleEmailSubmit(e: Event) {
        e.preventDefault()
        await fetchUsers()
        const user = users.value.find(u => u.email === email.value)
        if (user) {
            sentCode.value = generateCode()
            await fetch(`${API_URL}/recovery`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.value, code: sentCode.value })
            })
            step.value = 'code'
            error.value = ''
        } else {
            error.value = 'No users found with that email address.'
        }
    }

    function handleCodeSubmit(e: Event) {
        e.preventDefault()
        if (recoveryCode.value === sentCode.value) {
            step.value = 'reset'
            error.value = ''
        } else {
            error.value = 'Invalid recovery code'
        }
    }

    async function handlePasswordReset(e: Event) {
        e.preventDefault()
        const user = users.value.find(u => u.email === email.value)
        if (user) {
            const updatedUser = { ...user, password: newPassword.value }
            try {
                await fetch(`${API_URL}/user/${user.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedUser),
                })
                success.value = true
                error.value = ''
            } catch (err) {
                error.value = 'Failed to reset password'
            }
        }
    }
</script>

<template>
    <form class="login" @submit="submitForm">
        <template v-if="step === 'email'">
            <input type="email" placeholder="Email" v-model="email" id="email" required />
            <button type="submit">Send recovery code</button>
        </template>
        <template v-else-if="step === 'code'">
            <input type="text" placeholder="Recovery code" v-model="recoveryCode" id="code" required />
            <button type="submit">Verify Code</button>
        </template>
        <template v-else-if="step === 'reset'">
            <input type="password" placeholder="New password" v-model="newPassword" id="password" required />
            <button type="submit">Reset Password</button>
        </template>
        <div class="error" v-if="error">{{ error }}</div>
        <div class="success" v-if="success">Password reset successful! You can now log in.</div>
    </form>
</template>

<style>
    @import '../style/login.css';
</style>
