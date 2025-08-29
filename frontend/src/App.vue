<script setup lang="ts">
    import { inject, ref, watch } from 'vue'
    import { useRouter, useRoute } from 'vue-router'

    const API_URL = window.location.hostname == "localhost" ? "http://localhost:5000" : import.meta.env.VITE_API_URL
    
    const loggedIn = inject('loggedIn') as any
    const currentUser = ref(JSON.parse(localStorage.getItem('user') || 'null'))
    const router = useRouter()
    const route = useRoute()
    const showDeleteModal = ref(false)
    const loading = ref(false)
    const error = ref<Error | null>(null)
    const users = ref<any[]>([])
    const posts = ref<any[]>([])
    const comments = ref<any[]>([])
    const userIdToDelete = ref(0)

    watch(() => route.params.id, fetchUsers, { immediate: true })
    watch(() => route.params.id, fetchPosts, { immediate: true })
    watch(() => route.params.id, fetchComments, { immediate: true })
    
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

    function handleDeleteUser(userId: number) {
        userIdToDelete.value = userId
        showDeleteModal.value = true
    }

    function confirmDeleteUser() {
        if (userIdToDelete.value !== null) {
            deleteUser(userIdToDelete.value)
        }
        showDeleteModal.value = false
        userIdToDelete.value = 0
    }

    async function deleteUser(userId: number) {
        await fetchComments()
        await fetchPosts()
        let commentsToDelete = []
        let commentsIdToDelete: number[] = []
        const postsToDelete = posts.value.filter(post => post.userId === userId)
        for (const post of postsToDelete) {
            const relatedCommentsToDeletedPosts = comments.value.filter(comment => comment.postId === post.id)
            for (const comment of relatedCommentsToDeletedPosts) {
                commentsToDelete.push(comment)
            }
        }
        const relatedCommentsToUserId = comments.value.filter(comment => comment.userId === userId)
        for (const comment of relatedCommentsToUserId) {
            commentsToDelete.push(comment)
        }
        for (const comment of commentsToDelete) {
            if (!commentsIdToDelete.includes(comment.id)) {
                commentsIdToDelete.push(comment.id)
            }
        }
        try {
            for (const commentId of commentsIdToDelete) {
                await fetch(`${API_URL}/comment/${commentId}`, { method: 'DELETE' })
            }
            for (const post of postsToDelete) {
                await fetch(`${API_URL}/post/${post.id}`, { method: 'DELETE' })
            }
            const response = await fetch(`${API_URL}/user/${userId}`, { method: 'DELETE' })
            if (!response.ok) throw new Error('Failed to delete user')
            await fetchUsers()
            await fetchPosts()
            await fetchComments()
            handleLogout()
        } catch (err) {
            error.value = err as Error
        }
        handleLogout()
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

    async function fetchPosts() {
        loading.value = true
        try {
            const response = await fetch(`${API_URL}/post`)
            if (!response.ok) throw new Error('Network response was not ok')
            posts.value = await response.json()
        } catch (err) {
            error.value = err as Error
        } finally {
            loading.value = false
        }
    }

    async function fetchComments() {
        loading.value = true
        try {
            const response = await fetch(`${API_URL}/comment`)
            if (!response.ok) throw new Error('Network response was not ok')
            comments.value = await response.json()
        } catch (err) {
            error.value = err as Error
        } finally {
            loading.value = false
        }
    }
</script>

<template>
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
        <div class="modal">
            <h2>Are you sure you want to delete your account?</h2>
            <p>This will also remove all associated comments and posts.</p>
            <div class="modal-actions">
                <button class="delete-btn" @click="confirmDeleteUser">Delete</button>
                <button class="cancel-delete-btn" @click="showDeleteModal = false">Cancel</button>
            </div>
        </div>
    </div>
    <nav>
        <div class="nav-left">
            <span v-if="loggedIn && currentUser" class="user-name">👤 {{ currentUser.username }}</span>
            <button v-if="loggedIn" class="delete-account" @click="handleDeleteUser(currentUser.id)">Delete Account</button>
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