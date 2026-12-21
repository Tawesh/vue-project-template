import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { pinia, useAppStore } from './stores'
import { setupDirectives } from './directives'
import './assets/styles/index.scss'

const app = createApp(App)

app.use(pinia)
// 挂载前应用主题与侧边栏偏好，避免首屏闪烁
useAppStore().initPreferences()
app.use(router)
setupDirectives(app)

app.mount('#app')
