import { createApp, ref } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Login from './auth/login.vue'
import Logout from './auth/logout.vue'
import CreateAccount from './auth/create_account.vue'
import Social from './social.vue'
import ForgotPassword from './auth/forgot_password.vue'

const loggedIn = ref(false)

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/logout', component: Logout },
    { path: '/create-account', component: CreateAccount },
    { path: '/forgot-password', component: ForgotPassword },
    { path: '/social', component: Social, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/social' }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach((to, from, next) => {
    if (to.meta.requiresAuth && !loggedIn.value) {
        next('/login')
    } else {
        next()
    }
})

const app = createApp(App)
app.provide('loggedIn', loggedIn)
app.use(router)
app.mount('#app')
