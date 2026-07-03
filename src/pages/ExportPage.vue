<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency, formatDate } from '../utils/format'
import { calculatePacing } from '../utils/calculations'
import { exportCampaignReport, exportSimulationPlan, exportDailyBudgetReport } from '../utils/export'
import type { SimulationPlan } from '../types'

const store = usePacingStore()
const selectedPlanId = ref<string>('')

const pacingData = computed(() => {
  if (!store.selectedCampaign) return null
  return calculatePacing(
    store.selectedCampaign,
    store.dailyBudgets,
    new Date().toISOString().split('T')[0]
  )
})

const currentPlan = computed(() => 
  store.simulationPlans.find(p => p.id === selectedPlanId.value)
)

function handleExportCampaignReport() {
  if (!store.selectedCampaign || !pacingData.value) return
  exportCampaignReport(
    store.selectedCampaign,
    pacingData.value,
    store.campaignDailyBudgets,
    store.campaignRiskAlerts
  )
}

function handleExportDailyBudget() {
  if (!store.selectedCampaign) return
  exportDailyBudgetReport(store.selectedCampaign, store.campaignDailyBudgets)
}

function handleExportSimulationPlan() {
  if (!currentPlan.value) return
  exportSimulationPlan(currentPlan.value)
}

function handleExportAllPlans() {
  store.simulationPlans.forEach(plan => {
    exportSimulationPlan(plan)
  })
}

function getStatusType(status: string): 'success' | 'warning' | 'info' | 'danger' {
  switch (status) {
    case '已通过': return 'success'
    case '待审核': return 'warning'
    case '已拒绝': return 'danger'
    default: return 'info'
  }
}

function updatePlanStatus(id: string, status: SimulationPlan['status']) {
  store.updatePlanStatus(id, status)
}
</script>

<template>
  <div class="export-page">
    <div class="page-header">
      <h3>方案导出</h3>
    </div>

    <div v-if="!store.selectedCampaign" class="empty-state">
      <el-empty description="请先选择活动">
        <el-button type="primary" @click="$router.push('/campaigns')">前往活动管理</el-button>
      </el-empty>
    </div>

    <template v-else>
      <div class="export-sections">
        <el-card class="export-section">
          <template #header>
            <span>活动报告导出</span>
          </template>
          
          <div class="export-card-content">
            <div class="export-info">
              <h4>{{ store.selectedCampaign.name }}</h4>
              <p>导出完整的活动数据分析报告，包含预算消耗、Pacing 节奏、CPA 趋势和风险预警汇总</p>
            </div>
            
            <div class="export-actions">
              <el-button type="primary" @click="handleExportCampaignReport">
                <el-icon><Download /></el-icon>
                导出 JSON 报告
              </el-button>
              <el-button @click="handleExportDailyBudget">
                <el-icon><Document /></el-icon>
                导出日报 CSV
              </el-button>
            </div>
          </div>
        </el-card>

        <el-card class="export-section">
          <template #header>
            <span>模拟方案管理</span>
          </template>

          <div v-if="store.simulationPlans.length === 0" class="empty-plans">
            <el-empty description="暂无模拟方案">
              <el-button type="primary" @click="$router.push('/simulation')">前往创建方案</el-button>
            </el-empty>
          </div>

          <template v-else>
            <div class="plans-header">
              <el-select v-model="selectedPlanId" placeholder="选择方案" style="width: 300px">
                <el-option
                  v-for="plan in store.simulationPlans"
                  :key="plan.id"
                  :label="plan.name"
                  :value="plan.id"
                />
              </el-select>
              <el-button @click="handleExportAllPlans" :disabled="store.simulationPlans.length === 0">
                批量导出
              </el-button>
            </div>

            <div v-if="currentPlan" class="plan-details">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="方案名称">{{ currentPlan.name }}</el-descriptions-item>
                <el-descriptions-item label="状态">
                  <el-tag :type="getStatusType(currentPlan.status)">{{ currentPlan.status }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="创建时间">{{ formatDate(currentPlan.createdAt) }}</el-descriptions-item>
                <el-descriptions-item label="预算变更">
                  <span :class="{ positive: currentPlan.totalBudgetChange > 0, negative: currentPlan.totalBudgetChange < 0 }">
                    {{ currentPlan.totalBudgetChange > 0 ? '+' : '' }}{{ formatCurrency(currentPlan.totalBudgetChange) }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="预计 CPA 变化" :span="2">
                  <span :class="{ positive: currentPlan.expectedCpaChange > 0, negative: currentPlan.expectedCpaChange < 0 }">
                    {{ currentPlan.expectedCpaChange > 0 ? '+' : '' }}{{ currentPlan.expectedCpaChange.toFixed(1) }}%
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="方案描述" :span="2">{{ currentPlan.description || '无' }}</el-descriptions-item>
              </el-descriptions>

              <div class="plan-changes">
                <h5>预算变更明细</h5>
                <el-table :data="currentPlan.budgetChanges" size="small">
                  <el-table-column prop="date" label="日期" width="120" />
                  <el-table-column label="原预算" width="120">
                    <template #default="{ row }">
                      {{ formatCurrency(row.originalBudget) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="新预算" width="120">
                    <template #default="{ row }">
                      {{ formatCurrency(row.newBudget) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="变更" width="100">
                    <template #default="{ row }">
                      <span :class="{ positive: row.changeAmount > 0, negative: row.changeAmount < 0 }">
                        {{ row.changeAmount > 0 ? '+' : '' }}{{ formatCurrency(row.changeAmount) }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="changeType" label="类型">
                    <template #default="{ row }">
                      <el-tag :type="row.changeType === '增加' ? 'success' : row.changeType === '减少' ? 'danger' : 'info'" size="small">
                        {{ row.changeType }}
                      </el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>

              <div class="plan-actions">
                <el-button type="primary" @click="handleExportSimulationPlan">
                  <el-icon><Download /></el-icon>
                  导出此方案
                </el-button>
                <el-button 
                  v-if="currentPlan.status === '草稿'"
                  type="success"
                  @click="updatePlanStatus(currentPlan.id, '待审核')"
                >
                  提交审核
                </el-button>
                <el-button 
                  v-if="currentPlan.status === '待审核'"
                  type="success"
                  @click="updatePlanStatus(currentPlan.id, '已通过')"
                >
                  通过
                </el-button>
                <el-button 
                  v-if="currentPlan.status === '待审核'"
                  type="danger"
                  @click="updatePlanStatus(currentPlan.id, '已拒绝')"
                >
                  拒绝
                </el-button>
              </div>
            </div>
          </template>
        </el-card>
      </div>

      <el-card class="all-plans-section">
        <template #header>
          <span>所有方案列表</span>
        </template>

        <el-table :data="store.simulationPlans" style="width: 100%">
          <el-table-column prop="name" label="方案名称" width="200" />
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="预算变更" width="120">
            <template #default="{ row }">
              <span :class="{ positive: row.totalBudgetChange > 0, negative: row.totalBudgetChange < 0 }">
                {{ row.totalBudgetChange > 0 ? '+' : '' }}{{ formatCurrency(row.totalBudgetChange) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="CPA 变化" width="100">
            <template #default="{ row }">
              <span :class="{ positive: row.expectedCpaChange > 0, negative: row.expectedCpaChange < 0 }">
                {{ row.expectedCpaChange > 0 ? '+' : '' }}{{ row.expectedCpaChange.toFixed(1) }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="120">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button size="small" @click="selectedPlanId = row.id">查看</el-button>
              <el-button size="small" type="primary" @click="currentPlan && exportSimulationPlan(row)">导出</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<style scoped>
.export-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.empty-state {
  padding: 60px 0;
}

.export-sections {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.export-section :deep(.el-card__body) {
  padding: 20px;
}

.export-card-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.export-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #303133;
}

.export-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.export-actions {
  display: flex;
  gap: 12px;
}

.empty-plans {
  padding: 40px 0;
}

.plans-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.plan-details {
  margin-top: 20px;
}

.plan-changes {
  margin-top: 20px;
}

.plan-changes h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #606266;
}

.plan-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
}

.positive {
  color: #F56C6C;
}

.negative {
  color: #67C23A;
}

.all-plans-section :deep(.el-card__body) {
  padding: 0;
}
</style>
