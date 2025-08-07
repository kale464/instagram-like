<script setup lang="ts">
    import { ref, watch } from 'vue'
    import { useRoute } from 'vue-router'

    const storedUser = localStorage.getItem('user')
    const currentUser = storedUser ? JSON.parse(storedUser) : null
    const currentUserId = currentUser?.id ?? null

    const route = useRoute()
    const loading = ref(false)
    const error = ref<Error | null>(null)
    const users = ref<any[]>([])
    const posts = ref<any[]>([])
    const comments = ref<any[]>([])
    const message = ref('')
    const commentInputs = ref<{ [postId: number]: string }>({})
    const showPostForm = ref(false)
    const newPostDescription = ref('')
    const newPostImageUrls = ref<string[]>([''])
    const showDeleteModal = ref(false)
    const postToDelete = ref<number | null>(null)
    const showUpdateModal = ref(false)
    const postToUpdate = ref<number | null>(null)
    const updatedCommentInputs = ref<{ [commentId: number]: string }>({})
    const updateSuccessMessage = ref('')
    const updateErrorMessage = ref('')
    const updatedCommentId = ref(0)

    watch(() => route.params.id, fetchUsers, { immediate: true })
    watch(() => route.params.id, fetchPosts, { immediate: true })
    watch(() => route.params.id, fetchComments, { immediate: true })

    function getUsername(userId: number): string {
        const user = users.value.find(u => u.id === userId)
        return user ? user.username : 'Unknown User'
    }

    function commentsForPost(postId: number): any[] {
        return comments.value
            .filter(comment => comment.postId === postId)
            .sort((a, b) => {
                if (a.userId === currentUserId && b.userId !== currentUserId) return -1
                if (a.userId !== currentUserId && b.userId === currentUserId) return 1
                return 0
            })
    }

    async function submitPost() {
        const date = new Date().toISOString().split('T')[0]
        const description = newPostDescription.value.trim()
        const imageUrls = newPostImageUrls.value.map(url => url.trim()).filter(url => url.length > 0)
        if (!description) return
        await createPost(date, description, imageUrls)
        showPostForm.value = false
        newPostDescription.value = ''
        newPostImageUrls.value = ['']
        await fetchPosts()
    }

    function handleDeletePost(postId: number) {
        postToDelete.value = postId
        showDeleteModal.value = true
    }

    function confirmDeletePost() {
        if (postToDelete.value !== null) {
            deletePost(postToDelete.value)
        }
        postToDelete.value = null
        showDeleteModal.value = false
    }

    async function fetchUsers() {
        loading.value = true
        try {
            const response = await fetch(`http://localhost:5000/user`)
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
            const response = await fetch(`http://localhost:5000/post`)
            if (!response.ok) throw new Error('Network response was not ok')
            const allPosts = await response.json()
            posts.value = allPosts.sort((a: any, b: any) => {
                if (a.userId === currentUserId && b.userId !== currentUserId) return -1
                if (a.userId !== currentUserId && b.userId === currentUserId) return 1
                const dateA = new Date(a.date)
                const dateB = new Date(b.date)
                return dateB.getTime() - dateA.getTime()
            })
        } catch (err) {
            error.value = err as Error
        } finally {
            loading.value = false
        }
    }

    async function fetchComments() {
        loading.value = true
        try {
            const response = await fetch(`http://localhost:5000/comment`)
            if (!response.ok) throw new Error('Network response was not ok')
            comments.value = await response.json();
            comments.value.forEach(comment => {
                if (comment.userId === currentUserId) {
                    updatedCommentInputs.value[comment.id] = comment.content
                }
            });
        } catch (err) {
            error.value = err as Error
        } finally {
            loading.value = false
        }
    }

    async function createPost(date: string, description: string, imageUrls: string[]) {
        try {
            const response = await fetch('http://localhost:5000/post', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    date: date,
                    description: description,
                    userId: currentUserId,
                    imageUrls: imageUrls,
                }),
            })

            if (!response.ok) {
                throw new Error('Failed to create post')
            }

        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while creating your post.'
        }
    }

    async function createComment(postId: number) {
        const content = commentInputs.value[postId]?.trim()
        if (!content) return
        try {
            const response = await fetch('http://localhost:5000/comment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    content,
                    userId: currentUserId,
                    postId,
                }),
            })
            if (!response.ok) throw new Error('Failed to create comment')
            commentInputs.value[postId] = ''
            updateSuccessMessage.value = ''
            updateErrorMessage.value = ''
            await fetchComments()
        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while commenting.'
        }
    }

    async function deleteComment(commentId: number) {
        try {
            const response = await fetch(`http://localhost:5000/comment/${commentId}`, {
                method: 'DELETE',
            })
            if (!response.ok) {
                throw new Error('Failed to delete comment')
            }
            updateSuccessMessage.value = ''
            updateErrorMessage.value = ''
            await fetchComments()
        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while deleting the comment.'
        }
    }

    async function deletePost(postId: number) {
        try {
            const relatedComments = comments.value.filter(comment => comment.postId === postId)
            for (const comment of relatedComments) {
                await fetch(`http://localhost:5000/comment/${comment.id}`, {
                    method: 'DELETE',
                })
            }
            const response = await fetch(`http://localhost:5000/post/${postId}`, {
                method: 'DELETE',
            })
            if (!response.ok) {
                throw new Error('Failed to delete post')
            }
            await fetchComments()
            await fetchPosts()
        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while deleting the post and its comments.'
        }
    }

    async function updatePost() {
        if (postToUpdate.value === null) return
        const date = new Date().toISOString().split('T')[0]
        const description = newPostDescription.value.trim()
        const imageUrls = newPostImageUrls.value.map(url => url.trim()).filter(url => url.length > 0)
        if (!description) return
        try {
            const response = await fetch(`http://localhost:5000/post/${postToUpdate.value}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    date,
                    description,
                    userId: currentUserId,
                    imageUrls,
                }),
            })
            if (!response.ok) throw new Error('Failed to update post')
            showUpdateModal.value = false
            postToUpdate.value = null
            newPostDescription.value = ''
            newPostImageUrls.value = ['']
            await fetchPosts()
        } catch (err) {
            error.value = err as Error
            message.value = 'Something went wrong while updating the post.'
        }
    }

    function handleUpdatePost(postId: number) {
        postToUpdate.value = postId
        const post = posts.value.find(p => p.id === postId)
        if (post) {
            newPostDescription.value = post.description
            newPostImageUrls.value = post.imageUrls.length > 0 ? [...post.imageUrls] : ['']
        }
        showUpdateModal.value = true
    }

    function updateComment(commentId: number, content: string, postId: number) {
        if (!content.trim()) return
        fetch(`http://localhost:5000/comment/${commentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                content: content,
                userId: currentUserId,
                postId: postId,
            }),
        })
        .then(response => {
            if (!response.ok) throw new Error('Failed to update comment')
            updateSuccessMessage.value = 'Comment updated successfully !'
            updateErrorMessage.value = ''
            updatedCommentId.value = commentId
            return fetchComments()
        })
        .catch(err => {
            error.value = err as Error
            message.value = 'Something went wrong while updating the comment.'
        })
    }

    function handleUpdateComment(commentId: number, postId: number) {
        const updatedContent = updatedCommentInputs.value[commentId];
        if (updatedContent !== undefined && updatedContent.trim() !== "") {
            updateComment(commentId, updatedContent.trim(), postId);
        } else {
            updateSuccessMessage.value = ''
            updateErrorMessage.value = 'Comment cannot be empty.'
        }
    }
</script>

<template>
    <div class="post">
        <div v-if="showUpdateModal" class="modal-overlay" @click.self="showUpdateModal = false">
            <div class="modal">
                <h2>Update Post</h2>
                <form @submit.prevent="updatePost">
                    <input type="text" v-model="newPostDescription" placeholder="Description" required />
                    <div v-for="(url, index) in newPostImageUrls" :key="index" class="image-url-input">
                        <input v-model="newPostImageUrls[index]" placeholder="Image URL (optional)" />
                        <button type="button" @click="newPostImageUrls.splice(index, 1)" v-if="newPostImageUrls.length > 1">Remove</button>
                    </div>
                    <button type="button" @click="newPostImageUrls.push('')">Add Another Image</button>
                    <div class="modal-actions">
                        <button class="update-btn" type="submit">Update</button>
                        <button class="cancel-update-btn" type="button" @click="showUpdateModal = false">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
            <div class="modal">
                <h2>Are you sure you want to delete this post?</h2>
                <p>This will also remove all associated comments.</p>
                <div class="modal-actions">
                    <button class="delete-btn" @click="confirmDeletePost">Delete</button>
                    <button class="cancel-delete-btn" @click="showDeleteModal = false">Cancel</button>
                </div>
            </div>
        </div>
        
        <button class="add-post-button" @click="showPostForm = true">+</button>
        <div v-if="showPostForm" class="modal-overlay" @click.self="showPostForm = false">
            <div class="modal">
                <h2>Create a New Post</h2>
                <form @submit.prevent="submitPost">
                    <input type="text" v-model="newPostDescription" placeholder="Description" required />
                    <div v-for="(url, index) in newPostImageUrls" :key="index" class="image-url-input">
                        <input v-model="newPostImageUrls[index]" placeholder="Image URL (optional)" />
                        <button type="button" @click="newPostImageUrls.splice(index, 1)" v-if="newPostImageUrls.length > 1">Remove</button>
                    </div>
                    <button type="button" @click="newPostImageUrls.push('')">Add Another Image</button>
                    <div class="modal-actions">
                        <button class="create-btn" type="submit">Create</button>
                        <button class="cancel-create-btn" type="button" @click="showPostForm = false">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <div v-if="loading" class="loading">Loading...</div>
        <div v-if="error" class="error">{{ error.message }}</div>
        <div v-if="posts.length && users.length && comments.length" class="content">
            <ul>
                <li v-for="post in posts" :key="post.id" class="post-item">
                    <div class="post-header">
                        <button v-if="post.userId === currentUserId" class="delete-post" @click="handleDeletePost(post.id)">
                            Delete Post
                        </button>
                        <button v-if="post.userId === currentUserId" class="update-post" @click="handleUpdatePost(post.id)">
                            Update Post
                        </button>
                    </div>
                    <div class="image-scroll" v-if="post.imageUrls.length > 0">
                        <img v-for="imageUrl in post.imageUrls" :key="imageUrl" :src="imageUrl" />
                    </div>
                    <span class="post-description">
                        <strong>{{ getUsername(post.userId) }}</strong>:
                        {{ post.description }}
                        <i>({{ post.date }})</i>
                    </span>
                    <ul class="comments">
                        <li v-for="comment in commentsForPost(post.id)" :key="comment.id">
                            <span v-if="comment.userId !== currentUserId" class="comment-content">
                                <strong>{{ getUsername(comment.userId) }}</strong>:
                                {{ comment.content }}
                            </span>
                            <span v-if="comment.userId === currentUserId" class="comment-content">
                              <strong>{{ getUsername(comment.userId) }}</strong>:
                              <input v-model="updatedCommentInputs[comment.id]" :placeholder="comment.content" @keypress.enter="handleUpdateComment(comment.id, comment.postId)" class="update-comment" />
                              <span class="success-message" v-if="comment.id === updatedCommentId">{{ updateSuccessMessage }}</span>
                              <span class="error-message" v-if="comment.id === updatedCommentId">{{ updateErrorMessage }}</span>
                              <button class="delete-comment" @click="deleteComment(comment.id)">Delete</button>
                            </span>
                        </li>
                        <li>
                            <form @submit.prevent="createComment(post.id)">
                                <input v-model="commentInputs[post.id]" placeholder="Add a comment..." />
                                <button type="submit" hidden></button>
                            </form>
                        </li>
                    </ul>
                </li>
            </ul>
        </div>
    </div>
</template>

<style>
    @import './style/social.css';
</style>