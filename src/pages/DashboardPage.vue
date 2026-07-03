<script setup lang="ts">
import { computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency, formatNumber } from '../utils/format'
import { calculatePacing, calculateCpaDeviation } from '../utils/calculations'

const store = usePacingStore()

const pacingData = computed(() => {
  if (!store.selectedCampaign) return null
  return calculatePacing(
    store.selectedCampaign,
    store.dailyBudgets,
    new Date().toISOString().split('T')[0]
  )
})

const hasPacingData = computed(() => pacingData.value !== null)

const currentCpa = computed(() => {
  if (!store.selectedCampaignId) return 0
  const costs = store.conversionCosts.filter(c => c.campaignId === store.selectedCampaignId)
  if (costs.length === 0) return 0
  return costs.sort((a, b) => b.date.localeCompare(a.date))[0].cpa
})

const cpaDeviation = computed(() => {
  if (!store.campaignThresholdRule || currentCpa.value === 0) return 0
  return calculateCpaDeviation(currentCpa.value, store.campaignThresholdRule.cpaTarget)
})

const totalSpent = computed(() => {
  if (!store.selectedCampaignId) return 0
  return store.dailyBudgets
    .filter(b => b.campaignId === store.selectedCampaignId)
    .reduce((sum, b) => sum + b.spent, 0)
})

const totalConversions = computed(() => {
  if (!store.selectedCampaignId) return 0
  return store.dailyBudgets
    .filter(b => b.campaignId === store.selectedCampaignId)
    .reduce((sum, b) => sum + b.conversions, 0)
})

const statsCards = computed(() => [
  {
    title: '总消耗',
    value: formatCurrency(totalSpent.value),
    icon: 'Wallet',
    color: '#409EFF'
  },
  {
    title: '总转化',
    value: formatNumber(totalConversions.value),
    icon: 'TrendCharts',
    color: '#67C23A'
  },
  {
    title: '当前 CPA',
    value: formatCurrency(currentCpa.value),
    icon: 'Money',
    color: cpaDeviation.value > 20 ? '#F56C6C' : '#E6A23C'
  },
  {
    title: '剩余预算',
    value: pacingData.value ? formatCurrency(pacingData.value.remainingBudget) : '-',
    icon: 'CreditCard',
    color: pacingData.value && pacingData.value.remainingBudget < 0 ? '#F56C6C' : '#909399'
  }
])

const pacingStatus = computed(() => {
  if (!pacingData.value) return null
  const deviation = pacingData.value.deviation
  if (deviation > 0.15) return { text: '过快', color: '#F56C6C' }
  if (deviation > 0.05) return { text: '略快', color: '#E6A23C' }
  if (deviation < -0.15) return { text: '过慢', color: '#F56C6C' }
  if (deviation < -0.05) return { text: '略慢', color: '#E6A23C' }
  return { text: '正常', color: '#67C23A' }
})
</script>

<template>
  <div class="dashboard">
    <div v-if="!store.selectedCampaign" class="empty-state">
      <el-empty description="请先选择活动">
        <el-button type="primary" @click="$router.push('/campaigns')">前往活动管理</el-button>
      </el-empty>
    </div>

    <template v-else>
      <div class="campaign-info">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="campaign-name">{{ store.selectedCampaign.name }}</span>
              <el-tag :type="store.selectedCampaign.status === '投放中' ? 'success' : 'info'">
                {{ store.selectedCampaign.status }}
              </el-tag>
            </div>
          </template>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">活动目标</span>
              <span class="value">{{ store.selectedCampaign.objective }}</span>
            </div>
            <div class="info-item">
              <span class="label">投放周期</span>
              <span class="value">{{ store.selectedCampaign.startDate }} ~ {{ store.selectedCampaign.endDate }}</span>
            </div>
            <div class="info-item">
              <span class="label">总预算</span>
              <span class="value">{{ formatCurrency(store.selectedCampaign.totalBudget) }}</span>
            </div>
            <div class="info-item">
              <span class="label">日预算</span>
              <span class="value">{{ formatCurrency(store.selectedCampaign.dailyBudget) }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <div class="stats-grid">
        <el-card v-for="stat in statsCards" :key="stat.title" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
            </div>
            <el-icon :size="40" :color="stat.color" class="stat-icon">
              <component :is="stat.icon" />
            </el-icon>
          </div>
        </el-card>
      </div>

      <div class="pacing-section">
        <el-card class="pacing-card">
          <template #header>
            <div class="card-header">
              <span>Pacing 节奏分析</span>
              <el-tag v-if="pacingStatus" :style="{ backgroundColor: pacingStatus.color, borderColor: pacingStatus.color }">
                {{ pacingStatus.text }}
              </el-tag>
            </div>
          </template>
          
          <div v-if="hasPacingData" class="pacing-details">
            <div class="pacing-progress">
              <div class="progress-label">
                <span>消耗进度</span>
                <span>{{ (pacingData!.actualPacing * 100).toFixed(1) }}% / {{ (pacingData!.idealPacing * 100).toFixed(1) }}% (理想)</span>
              </div>
              <el-progress 
                :percentage="Math.min(100, pacingData!.actualPacing * 100)" 
                :stroke-width="20"
                :format="() => `${(pacingData!.actualPacing * 100).toFixed(1)}%`"
              />
              <div class="ideal-line" :style="{ left: `${pacingData!.idealPacing * 100}%` }">
                <span>理想</span>
              </div>
            </div>

            <div class="pacing-metrics">
              <div class="metric-item">
                <span class="metric-label">剩余天数</span>
                <span class="metric-value">{{ pacingData!.remainingDays }} 天</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">节奏偏差</span>
                <span class="metric-value" :class="{ positive: pacingData!.deviation > 0, negative: pacingData!.deviation < 0 }">
                  {{ pacingData!.deviation > 0 ? '+' : '' }}{{ (pacingData!.deviation * 100).toFixed(1) }}%
                </span>
              </div>
              <div class="metric-item">
                <span class="metric-label">预计超耗</span>
                <span class="metric-value warning">{{ formatCurrency(pacingData!.projectedOverspend) }}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">预计省耗</span>
                <span class="metric-value success">{{ formatCurrency(pacingData!.projectedUnderSpend) }}</span>
              </div>
            </div>

            <div class="cpa-analysis">
              <div class="cpa-header">CPA 分析</div>
              <div class="cpa-values">
                <div class="cpa-item">
                  <span class="cpa-label">当前 CPA</span>
                  <span class="cpa-value current">{{ formatCurrency(currentCpa) }}</span>
                </div>
                <div class="cpa-item">
                  <span class="cpa-label">目标 CPA</span>
                  <span class="cpa-value target">{{ formatCurrency(store.campaignThresholdRule?.cpaTarget || 0) }}</span>
                </div>
                <div class="cpa-item">
                  <span class="cpa-label">偏离度</span>
                  <span class="cpa-value deviation" :class="{ warning: cpaDeviation > 20 }">
                    {{ cpaDeviation > 0 ? '+' : '' }}{{ cpaDeviation.toFixed(1) }}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="recent-alerts">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近风险预警</span>
              <el-button text type="primary" @click="$router.push('/alerts')">查看全部</el-button>
            </div>
          </template>
          
          <el-table :data="store.campaignRiskAlerts.slice(0, 5)" style="width: 100%">
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.level === '高' || row.level === '紧急' ? 'danger' : row.level === '中' ? 'warning' : 'info'">
                  {{ row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="message" label="消息" />
            <el-table-column prop="level" label="等级" width="80">
              <template #default="{ row }">
                <el-tag :type="row.level === '高' || row.level === '紧急' ? 'danger' : row.level === '中' ? 'warning' : 'info'">
                  {{ row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="acknowledged" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.acknowledged ? 'success' : 'danger'">
                  {{ row.acknowledged ? '已确认' : '待处理' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.empty-state {
  padding: 60px 0;
}

.campaign-info {
  margin-bottom: 20px;
}

.info-card :deep(.el-card__header) {
  padding: 14px 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.campaign-name {
  font-size: 16px;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 12px;
  color: #909399;
}

.info-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
}

.stat-icon {
  opacity: 0.8;
}

.pacing-section {
  margin-bottom: 20px;
}

.pacing-card :deep(.el-card__body) {
  padding: 20px;
}

.pacing-progress {
  margin-bottom: 24px;
  position: relative;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.ideal-line {
  position: absolute;
  top: 30px;
  width: 2px;
  height: 20px;
  background: #F56C6C;
  transform: translateX(-50%);
}

.ideal-line::after {
  content: '理想';
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #F56C6C;
  white-space: nowrap;
}

.pacing-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.metric-label {
  font-size: 12px;
  color: #909399;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.metric-value.positive {
  color: #F56C6C;
}

.metric-value.negative {
  color: #67C23A;
}

.metric-value.warning {
  color: #E6A23C;
}

.metric-value.success {
  color: #67C23A;
}

.cpa-analysis {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.cpa-header {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
  color: #303133;
}

.cpa-values {
  display: flex;
  justify-content: space-around;
}

.cpa-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.cpa-label {
  font-size: 12px;
  color: #909399;
}

.cpa-value {
  font-size: 20px;
  font-weight: 600;
}

.cpa-value.current {
  color: #409EFF;
}

.cpa-value.target {
  color: #909399;
}

.cpa-value.deviation {
  color: #67C23A;
}

.cpa-value.deviation.warning {
  color: #F56C6C;
}

.recent-alerts :deep(.el-card__header) {
  padding: 14px 20px;
}
</style>
