import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Login from './login/login.vue'
import Logout from './login/logout.vue'
import CreateAccount from './login/create_account.vue'

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/logout', component: Logout },
    { path: '/create-account', component: CreateAccount },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

createApp(App).use(router).mount('#app')