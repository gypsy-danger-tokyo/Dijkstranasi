import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from './components/LandingPage.vue'
import MapView from './components/MapView.vue'

const routes = [
  {
    path: '/',
    name: 'Landing',
    component: LandingPage
  },
  {
    path: '/map/:city',
    name: 'MapView',
    component: MapView,
    props: route => ({ city: route.params.city })
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router 