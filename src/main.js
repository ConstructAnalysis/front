import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import '@/assets/constants.scss'
import '@/assets/ui.scss'
import '@/assets/common.css'
import router from '@/router/index.js'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.mount('#app')
