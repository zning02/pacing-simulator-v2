<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency, generateId, addDays } from '../utils/format'
import { simulateFutureSpending, calculatePacing, validateBudgetRedistribution } from '../utils/calculations'
import type { SimulationPlan, BudgetChange } from '../types'

const store = usePacingStore()

const planName = ref('')
const planDescription = ref('')
const budgetChanges = ref<BudgetChange[]>([])
const simulationDays = ref(7)
const draggingDate = ref<string | null>(null)

const currentPacing = computed(() => {
  if (!store.selectedCampaign) return null
  return calculatePacing(
    store.selectedCampaign,
    store.dailyBudgets,
    new Date().toISOString().split('T')[0]
  )
})

const projectedSpending = computed(() => {
  if (!store.selectedCampaign) return []
  return simulateFutureSpending(
    store.selectedCampaign,
    store.dailyBudgets,
    budgetChanges.value,
    simulationDays.value
  )
})

const totalBudgetChange = computed(() => {
  return budgetChanges.value.reduce((sum, b) => sum + b.changeAmount, 0)
})

const validationResult = computed(() => {
  if (!store.selectedCampaign) return { valid: true, error: undefined, totalChange: 0 }
  return validateBudgetRedistribution(
    store.selectedCampaign.dailyBudget * budgetChanges.value.length,
    budgetChanges.value
  )
})

const availableDates = computed(() => {
  const dates: string[] = []
  const today = new Date()
  for (let i = 1; i <= simulationDays.value; i++) {
    dates.push(addDays(today.toISOString().split('T')[0], i))
  }
  return dates
})

function addDateToChanges(date: string) {
  if (!store.selectedCampaign) return
  
  const existing = budgetChanges.value.find(b => b.date === date)
  if (existing) return

  budgetChanges.value.push({
    date,
    originalBudget: store.selectedCampaign.dailyBudget,
    newBudget: store.selectedCampaign.dailyBudget,
    changeAmount: 0,
    changeType: '保持'
  })
}

function removeChange(date: string) {
  budgetChanges.value = budgetChanges.value.filter(b => b.date !== date)
}

function updateChangeAmount(change: BudgetChange, newAmount: number) {
  change.newBudget = newAmount
  change.changeAmount = newAmount - change.originalBudget
  change.changeType = change.changeAmount > 0 ? '增加' : change.changeAmount < 0 ? '减少' : '保持'
}

function handleDragStart(date: string) {
  draggingDate.value = date
}

function handleDragEnd() {
  draggingDate.value = null
}

function handleDrop(date: string) {
  if (draggingDate.value && draggingDate.value !== date) {
    const fromChange = budgetChanges.value.find(b => b.date === draggingDate.value)
    const toChange = budgetChanges.value.find(b => b.date === date)
    
    if (fromChange && toChange) {
      const tempBudget = fromChange.newBudget
      fromChange.newBudget = toChange.newBudget
      fromChange.changeAmount = fromChange.newBudget - fromChange.originalBudget
      fromChange.changeType = fromChange.changeAmount > 0 ? '增加' : fromChange.changeAmount < 0 ? '减少' : '保持'
      
      toChange.newBudget = tempBudget
      toChange.changeAmount = toChange.newBudget - toChange.originalBudget
      toChange.changeType = toChange.changeAmount > 0 ? '增加' : toChange.changeAmount < 0 ? '减少' : '保持'
    }
  }
  draggingDate.value = null
}

function saveSimulationPlan() {
  if (!store.selectedCampaign || !planName.value) return

  const plan: SimulationPlan = {
    id: generateId('plan'),
    name: planName.value,
    description: planDescription.value,
    budgetChanges: [...budgetChanges.value],
    createdAt: new Date().toISOString(),
    status: '草稿',
    totalBudgetChange: totalBudgetChange.value,
    expectedCpaChange: calculateExpectedCpaChange()
  }

  store.addSimulationPlan(plan)
  
  planName.value = ''
  planDescription.value = ''
  budgetChanges.value = []
}

function calculateExpectedCpaChange(): number {
  if (!store.selectedCampaign) return 0
  
  const currentSpent = store.dailyBudgets
    .filter(b => b.campaignId === store.selectedCampaign!.id)
    .reduce((sum, b) => sum + b.spent, 0)
  
  const currentConversions = store.dailyBudgets
    .filter(b => b.campaignId === store.selectedCampaign!.id)
    .reduce((sum, b) => sum + b.conversions, 0)

  const projectedSpent = projectedSpending.value.reduce((sum, p) => sum + p.projectedSpend, 0)
  const projectedConversions = projectedSpending.value.reduce((sum, p) => sum + p.projectedConversions, 0)

  const currentCpa = currentConversions > 0 ? currentSpent / currentConversions : 0
  const projectedCpa = projectedConversions > 0 ? projectedSpent / projectedConversions : 0

  if (currentCpa === 0) return 0
  return ((projectedCpa - currentCpa) / currentCpa) * 100
}

function resetSandbox() {
  budgetChanges.value = []
}
</script>

<template>
  <div class="simulation-page">
    <div class="page-header">
      <h3>消耗曲线沙盒</h3>
      <el-button @click="resetSandbox">重置沙盒</el-button>
    </div>

    <div v-if="!store.selectedCampaign" class="empty-state">
      <el-empty description="请先选择活动">
        <el-button type="primary" @click="$router.push('/campaigns')">前往活动管理</el-button>
      </el-empty>
    </div>

    <template v-else>
      <div class="sandbox-layout">
        <div class="sandbox-controls">
          <el-card>
            <template #header>
              <span>沙盒配置</span>
            </template>
            
            <el-form label-width="100px">
              <el-form-item label="模拟天数">
                <el-slider v-model="simulationDays" :min="3" :max="14" :marks="{ 3: '3', 7: '7', 14: '14' }" />
              </el-form-item>
            </el-form>

            <div class="available-dates">
              <div class="dates-label">可添加日期：</div>
              <div class="dates-list">
                <el-tag 
                  v-for="date in availableDates" 
                  :key="date"
                  class="date-tag"
                  :type="budgetChanges.some(b => b.date === date) ? 'success' : 'info'"
                  :class="{ disabled: budgetChanges.some(b => b.date === date) }"
                  @click="addDateToChanges(date)"
                >
                  {{ date }}
                </el-tag>
              </div>
            </div>
          </el-card>

          <el-card class="changes-card">
            <template #header>
              <span>预算调整明细</span>
            </template>

            <div v-if="budgetChanges.length === 0" class="empty-changes">
              点击上方日期添加预算调整
            </div>

            <div v-else class="changes-list">
              <div 
                v-for="change in budgetChanges" 
                :key="change.date"
                class="change-item"
                draggable="true"
                @dragstart="handleDragStart(change.date)"
                @dragend="handleDragEnd"
                @dragover.prevent
                @drop="handleDrop(change.date)"
              >
                <div class="change-date">
                  <el-icon><Rank /></el-icon>
                  {{ change.date }}
                </div>
                <div class="change-inputs">
                  <el-input-number
                    v-model="change.newBudget"
                    :min="0"
                    :step="100"
                    size="small"
                    @change="(val: number) => updateChangeAmount(change, val)"
                  />
                  <el-tag :type="change.changeType === '增加' ? 'success' : change.changeType === '减少' ? 'danger' : 'info'">
                    {{ change.changeType }} {{ formatCurrency(Math.abs(change.changeAmount)) }}
                  </el-tag>
                </div>
                <el-button text type="danger" size="small" @click="removeChange(change.date)">
                  <el-icon><Close /></el-icon>
                </el-button>
              </div>
            </div>

            <div v-if="budgetChanges.length > 0" class="changes-summary">
              <div class="summary-item">
                <span>总预算变更：</span>
                <span :class="{ positive: totalBudgetChange > 0, negative: totalBudgetChange < 0 }">
                  {{ totalBudgetChange > 0 ? '+' : '' }}{{ formatCurrency(totalBudgetChange) }}
                </span>
              </div>
              <div v-if="!validationResult.valid" class="validation-error">
                {{ validationResult.error }}
              </div>
            </div>
          </el-card>

          <el-card>
            <template #header>
              <span>保存方案</span>
            </template>
            
            <el-form label-width="80px">
              <el-form-item label="方案名称">
                <el-input v-model="planName" placeholder="请输入方案名称" />
              </el-form-item>
              <el-form-item label="备注">
                <el-input v-model="planDescription" type="textarea" :rows="2" placeholder="请输入备注" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :disabled="!planName || budgetChanges.length === 0" @click="saveSimulationPlan">
                  保存方案
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </div>

        <div class="simulation-results">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>模拟结果预览</span>
                <el-tag v-if="currentPacing" :type="currentPacing.deviation > 0.1 ? 'danger' : currentPacing.deviation < -0.1 ? 'warning' : 'success'">
                  当前节奏：{{ currentPacing.deviation > 0.1 ? '过快' : currentPacing.deviation < -0.1 ? '过慢' : '正常' }}
                </el-tag>
              </div>
            </template>

            <div class="projection-chart">
              <div class="chart-placeholder">
                <el-icon :size="60" color="#409EFF"><TrendCharts /></el-icon>
                <p>未来 {{ simulationDays }} 天消耗预测</p>
              </div>
              
              <div class="projection-table">
                <el-table :data="projectedSpending" size="small">
                  <el-table-column prop="date" label="日期" width="120" />
                  <el-table-column label="预算">
                    <template #default="{ row }">
                      {{ budgetChanges.find(b => b.date === row.date)?.newBudget || store.selectedCampaign?.dailyBudget || 0 }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="projectedSpend" label="预计消耗">
                    <template #default="{ row }">
                      {{ formatCurrency(row.projectedSpend) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="projectedConversions" label="预计转化" />
                  <el-table-column label="预计CPA">
                    <template #default="{ row }">
                      {{ row.projectedConversions > 0 ? formatCurrency(row.projectedSpend / row.projectedConversions) : '-' }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>

            <div class="projection-summary">
              <div class="summary-card">
                <div class="summary-label">预计总消耗</div>
                <div class="summary-value">
                  {{ formatCurrency(projectedSpending.reduce((sum, p) => sum + p.projectedSpend, 0)) }}
                </div>
              </div>
              <div class="summary-card">
                <div class="summary-label">预计总转化</div>
                <div class="summary-value">
                  {{ projectedSpending.reduce((sum, p) => sum + p.projectedConversions, 0) }}
                </div>
              </div>
              <div class="summary-card">
                <div class="summary-label">预计平均 CPA</div>
                <div class="summary-value">
                  {{ 
                    projectedSpending.reduce((sum, p) => sum + p.projectedConversions, 0) > 0 
                      ? formatCurrency(projectedSpending.reduce((sum, p) => sum + p.projectedSpend, 0) / projectedSpending.reduce((sum, p) => sum + p.projectedConversions, 0))
                      : '-'
                  }}
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.simulation-page {
  max-width: 1400px;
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

.empty-state {
  padding: 60px 0;
}

.sandbox-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 20px;
}

.sandbox-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.available-dates {
  margin-top: 16px;
}

.dates-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.dates-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.date-tag {
  cursor: pointer;
}

.date-tag.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.changes-card {
  max-height: 400px;
  overflow-y: auto;
}

.empty-changes {
  text-align: center;
  padding: 20px;
  color: #909399;
}

.changes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: grab;
}

.change-item:active {
  cursor: grabbing;
}

.change-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
  min-width: 100px;
}

.change-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.changes-summary {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.summary-item .positive {
  color: #F56C6C;
}

.summary-item .negative {
  color: #67C23A;
}

.validation-error {
  margin-top: 8px;
  font-size: 12px;
  color: #F56C6C;
}

.simulation-results {
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.projection-chart {
  margin-bottom: 20px;
}

.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.chart-placeholder p {
  margin-top: 12px;
  color: #909399;
}

.projection-table {
  margin-top: 16px;
}

.projection-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.summary-card {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
}

.summary-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}
</style>
