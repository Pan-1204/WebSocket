import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

// window.global = window;
(window as any).global = window;

createApp(App).mount('#app')