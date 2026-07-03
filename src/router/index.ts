import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../pages/DashboardPage.vue')
  },
  {
    path: '/campaigns',
    name: 'Campaigns',
    component: () => import('../pages/CampaignsPage.vue')
  },
  {
    path: '/simulation',
    name: 'Simulation',
    component: () => import('../pages/SimulationPage.vue')
  },
  {
    path: '/pacing',
    name: 'Pacing',
    component: () => import('../pages/PacingPage.vue')
  },
  {
    path: '/threshold',
    name: 'Threshold',
    component: () => import('../pages/ThresholdPage.vue')
  },
  {
    path: '/alerts',
    name: 'Alerts',
    component: () => import('../pages/AlertsPage.vue')
  },
  {
    path: '/export',
    name: 'Export',
    component: () => import('../pages/ExportPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
