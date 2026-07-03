<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatDateTime } from '../utils/format'

const store = usePacingStore()
const activeTab = ref('all')

const filteredAlerts = computed(() => {
  if (activeTab.value === 'all') {
    return store.riskAlerts
  } else if (activeTab.value === 'unread') {
    return store.riskAlerts.filter(a => !a.acknowledged)
  } else {
    return store.riskAlerts.filter(a => a.acknowledged)
  }
})

const alertsByCampaign = computed(() => {
  const grouped: Record<string, typeof store.riskAlerts> = {}
  
  filteredAlerts.value.forEach(alert => {
    if (!grouped[alert.campaignId]) {
      grouped[alert.campaignId] = []
    }
    grouped[alert.campaignId].push(alert)
  })
  
  return Object.entries(grouped).map(([campaignId, alerts]) => ({
    campaignId,
    campaignName: getCampaignName(campaignId),
    alerts,
    highCount: alerts.filter(a => a.level === '高' || a.level === '紧急' && !a.acknowledged).length
  }))
})

function getCampaignName(campaignId: string): string {
  const campaign = store.campaigns.find(c => c.id === campaignId)
  return campaign?.name || '未知活动'
}

function getLevelType(level: string): 'danger' | 'warning' | 'info' | 'success' {
  if (level === '高' || level === '紧急') return 'danger'
  if (level === '中') return 'warning'
  return 'info'
}

function getTypeIcon(type: string): string {
  switch (type) {
    case '超耗': return 'Wallet'
    case '过快': return 'TopRight'
    case '过慢': return 'BottomLeft'
    case 'CPA过高': return 'TrendCharts'
    case '预算不足': return 'CreditCard'
    default: return 'Warning'
  }
}

function acknowledgeAlert(id: string) {
  store.acknowledgeAlert(id)
}

function acknowledgeAll() {
  store.riskAlerts
    .filter(a => !a.acknowledged)
    .forEach(a => store.acknowledgeAlert(a.id))
}

function generateAlerts() {
  if (store.selectedCampaignId) {
    store.generateAlertsForCampaign(store.selectedCampaignId)
  } else {
    store.campaigns.forEach(c => store.generateAlertsForCampaign(c.id))
  }
}
</script>

<template>
  <div class="alerts-page">
    <div class="page-header">
      <h3>风险预警</h3>
      <div class="header-actions">
        <el-button @click="generateAlerts">
          <el-icon><Refresh /></el-icon>
          生成预警
        </el-button>
        <el-button type="primary" @click="acknowledgeAll" :disabled="store.unacknowledgedAlerts.length === 0">
          <el-icon><Check /></el-icon>
          全部已读
        </el-button>
      </div>
    </div>

    <div class="stats-bar">
      <div class="stat-item">
        <span class="stat-value">{{ store.riskAlerts.length }}</span>
        <span class="stat-label">总计</span>
      </div>
      <div class="stat-item warning">
        <span class="stat-value">{{ store.unacknowledgedAlerts.length }}</span>
        <span class="stat-label">待处理</span>
      </div>
      <div class="stat-item danger">
        <span class="stat-value">{{ store.riskAlerts.filter(a => (a.level === '高' || a.level === '紧急') && !a.acknowledged).length }}</span>
        <span class="stat-label">高危</span>
      </div>
      <div class="stat-item success">
        <span class="stat-value">{{ store.riskAlerts.filter(a => a.acknowledged).length }}</span>
        <span class="stat-label">已处理</span>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="alerts-tabs">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="待处理" name="unread" />
      <el-tab-pane label="已处理" name="read" />
    </el-tabs>

    <div v-if="filteredAlerts.length === 0" class="empty-state">
      <el-empty :description="activeTab === 'all' ? '暂无风险预警' : activeTab === 'unread' ? '暂无待处理预警' : '暂无已处理预警'" />
    </div>

    <div v-else class="alerts-list">
      <div v-for="group in alertsByCampaign" :key="group.campaignId" class="alert-group">
        <div class="group-header">
          <span class="campaign-name">{{ group.campaignName }}</span>
          <el-badge v-if="group.highCount > 0" :value="group.highCount" type="danger" />
        </div>

        <div class="alerts-grid">
          <el-card 
            v-for="alert in group.alerts" 
            :key="alert.id" 
            class="alert-card"
            :class="{ unacknowledged: !alert.acknowledged, [alert.level]: true }"
          >
            <div class="alert-header">
              <div class="alert-type">
                <el-icon :size="20"><component :is="getTypeIcon(alert.type)" /></el-icon>
                <span>{{ alert.type }}</span>
              </div>
              <el-tag :type="getLevelType(alert.level)" size="small">
                {{ alert.level }}
              </el-tag>
            </div>
            
            <div class="alert-content">
              <p class="alert-message">{{ alert.message }}</p>
              <div class="alert-suggestion">
                <span class="suggestion-label">建议：</span>
                <span>{{ alert.suggestion }}</span>
              </div>
            </div>
            
            <div class="alert-footer">
              <span class="alert-time">{{ formatDateTime(alert.createdAt) }}</span>
              <el-button 
                v-if="!alert.acknowledged" 
                size="small" 
                type="primary" 
                plain
                @click="acknowledgeAlert(alert.id)"
              >
                标记已读
              </el-button>
              <el-tag v-else type="success" size="small">已确认</el-tag>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alerts-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-bar {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-item {
  flex: 1;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-item.warning .stat-value {
  color: #E6A23C;
}

.stat-item.danger .stat-value {
  color: #F56C6C;
}

.stat-item.success .stat-value {
  color: #67C23A;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.alerts-tabs {
  margin-bottom: 20px;
}

.empty-state {
  padding: 60px 0;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.alert-group {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.campaign-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.alerts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 16px;
}

.alert-card {
  transition: transform 0.2s;
}

.alert-card:hover {
  transform: translateY(-2px);
}

.alert-card.unacknowledged {
  border-left: 4px solid #F56C6C;
}

.alert-card.unacknowledged.高,
.alert-card.unacknowledged.紧急 {
  border-left-color: #F56C6C;
  background: #FEF0F0;
}

.alert-card.unacknowledged.中 {
  border-left-color: #E6A23C;
  background: #FDF6EC;
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.alert-type {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.alert-content {
  margin-bottom: 12px;
}

.alert-message {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.5;
}

.alert-suggestion {
  font-size: 12px;
  color: #909399;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
}

.suggestion-label {
  font-weight: 500;
}

.alert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.alert-time {
  font-size: 12px;
  color: #909399;
}
</style>
