<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePacingStore } from './stores/pacing'
import { isDataInitialized } from './services/storage'

const router = useRouter()
const route = useRoute()
const store = usePacingStore()

const menuItems = [
  { path: '/', title: '数据概览', icon: 'DataAnalysis' },
  { path: '/campaigns', title: '活动管理', icon: 'Promotion' },
  { path: '/simulation', title: '消耗模拟', icon: 'TrendCharts' },
  { path: '/pacing', title: 'Pacing 曲线', icon: 'Odometer' },
  { path: '/threshold', title: '阈值配置', icon: 'Setting' },
  { path: '/alerts', title: '风险预警', icon: 'Warning' },
  { path: '/export', title: '方案导出', icon: 'Download' }
]

const alertCount = computed(() => store.unacknowledgedAlerts.length)

function handleMenuSelect(index: string) {
  router.push(index)
}

onMounted(() => {
  if (!isDataInitialized()) {
    store.initializeSeedData()
  } else {
    store.loadAllData()
  }
})
</script>

<template>
  <el-container class="app-container">
    <el-aside width="220px" class="app-aside">
      <div class="logo">
        <el-icon :size="28" color="#409EFF"><TrendCharts /></el-icon>
        <span class="logo-text">Pacing 模拟器</span>
      </div>
      <el-menu
        :default-active="route.path"
        class="app-menu"
        @select="handleMenuSelect"
      >
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
          <el-badge 
            v-if="item.path === '/alerts' && alertCount > 0" 
            :value="alertCount" 
            class="alert-badge"
          />
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="app-header">
        <div class="header-title">
          <h2>{{ menuItems.find(m => m.path === route.path)?.title || '广告预算 Pacing 模拟器' }}</h2>
        </div>
        <div class="header-actions">
          <el-select
            v-if="store.campaigns.length > 0"
            v-model="store.selectedCampaignId"
            placeholder="选择活动"
            class="campaign-selector"
            @change="store.selectCampaign"
          >
            <el-option
              v-for="campaign in store.campaigns"
              :key="campaign.id"
              :label="campaign.name"
              :value="campaign.id"
            />
          </el-select>
        </div>
      </el-header>
      
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.app-container {
  height: 100vh;
}

.app-aside {
  background: #1e1e2e;
  color: #fff;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid #333;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.app-menu {
  border-right: none;
  background: transparent;
}

.app-menu :deep(.el-menu-item) {
  color: #a0a0a0;
  margin: 4px 8px;
  border-radius: 8px;
}

.app-menu :deep(.el-menu-item:hover) {
  background: #2d2d3f;
  color: #fff;
}

.app-menu :deep(.el-menu-item.is-active) {
  background: #409EFF;
  color: #fff;
}

.alert-badge {
  position: absolute;
  right: 20px;
}

.app-header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.header-title h2 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.campaign-selector {
  width: 240px;
}

.app-main {
  background: #f5f7fa;
  padding: 20px;
  overflow-y: auto;
}
</style>
