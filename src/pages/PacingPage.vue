<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency } from '../utils/format'
import { calculatePacing } from '../utils/calculations'
import * as echarts from 'echarts'

const store = usePacingStore()
const chartRef = ref<HTMLDivElement>()

const pacingData = computed(() => {
  if (!store.selectedCampaign) return null
  return calculatePacing(
    store.selectedCampaign,
    store.dailyBudgets,
    new Date().toISOString().split('T')[0]
  )
})

const chartData = computed(() => {
  if (!store.selectedCampaign) return []
  
  const startDate = new Date(store.selectedCampaign.startDate)
  const endDate = new Date(store.selectedCampaign.endDate)
  
  const data: { date: string; ideal: number; actual: number }[] = []
  let cumulativeIdeal = 0
  let cumulativeActual = 0
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  const dailyIdeal = store.selectedCampaign.totalBudget / totalDays
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    cumulativeIdeal += dailyIdeal
    
    const dayBudgets = store.dailyBudgets.filter(
      b => b.campaignId === store.selectedCampaign!.id && b.date === dateStr
    )
    const daySpent = dayBudgets.reduce((sum, b) => sum + b.spent, 0)
    cumulativeActual += daySpent
    
    data.push({
      date: dateStr,
      ideal: cumulativeIdeal,
      actual: cumulativeActual
    })
  }
  
  return data
})

const dailyChartData = computed(() => {
  if (!store.selectedCampaign) return []
  
  const budgets = store.dailyBudgets
    .filter(b => b.campaignId === store.selectedCampaign!.id)
    .sort((a, b) => a.date.localeCompare(b.date))
  
  return budgets.map(b => ({
    date: b.date,
    budget: b.budget,
    spent: b.spent,
    rate: (b.spent / b.budget) * 100
  }))
})

function initChart() {
  if (!chartRef.value || chartData.value.length === 0) return
  
  const chart = echarts.init(chartRef.value)
  
  const dates = chartData.value.map(d => d.date)
  const idealData = chartData.value.map(d => d.ideal)
  const actualData = chartData.value.map(d => d.actual)
  
  const option = {
    title: {
      text: '累计消耗曲线',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any[]) => {
        return params.map(p => `${p.seriesName}: ${formatCurrency(p.value)}`).join('<br>')
      }
    },
    legend: {
      data: ['理想消耗', '实际消耗'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => formatCurrency(value)
      }
    },
    series: [
      {
        name: '理想消耗',
        type: 'line',
        data: idealData,
        smooth: true,
        lineStyle: {
          type: 'dashed',
          color: '#67C23A'
        },
        areaStyle: {
          color: 'rgba(103, 194, 58, 0.1)'
        }
      },
      {
        name: '实际消耗',
        type: 'line',
        data: actualData,
        smooth: true,
        lineStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: 'rgba(64, 158, 255, 0.1)'
        }
      }
    ]
  }
  
  chart.setOption(option)
}

function initDailyChart() {
  const chartDom = document.getElementById('daily-chart')
  if (!chartDom || dailyChartData.value.length === 0) return
  
  const chart = echarts.init(chartDom)
  
  const dates = dailyChartData.value.map(d => d.date)
  const budgetData = dailyChartData.value.map(d => d.budget)
  const spentData = dailyChartData.value.map(d => d.spent)
  
  const option = {
    title: {
      text: '日消耗对比',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['日预算', '实际消耗'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => formatCurrency(value)
      }
    },
    series: [
      {
        name: '日预算',
        type: 'bar',
        data: budgetData,
        itemStyle: {
          color: '#E6A23C'
        }
      },
      {
        name: '实际消耗',
        type: 'bar',
        data: spentData,
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
  
  chart.setOption(option)
}

onMounted(() => {
  setTimeout(() => {
    initChart()
    initDailyChart()
  }, 100)
})
</script>

<template>
  <div class="pacing-page">
    <div class="page-header">
      <h3>Pacing 曲线分析</h3>
    </div>

    <div v-if="!store.selectedCampaign" class="empty-state">
      <el-empty description="请先选择活动">
        <el-button type="primary" @click="$router.push('/campaigns')">前往活动管理</el-button>
      </el-empty>
    </div>

    <template v-else>
      <div class="pacing-summary">
        <el-card class="summary-card">
          <div class="summary-content">
            <div class="summary-item">
              <span class="label">理想节奏</span>
              <span class="value">{{ pacingData ? (pacingData.idealPacing * 100).toFixed(1) : 0 }}%</span>
            </div>
            <div class="summary-item">
              <span class="label">实际节奏</span>
              <span class="value" :class="{ fast: pacingData && pacingData.actualPacing > pacingData.idealPacing * 1.1, slow: pacingData && pacingData.actualPacing < pacingData.idealPacing * 0.9 }">
                {{ pacingData ? (pacingData.actualPacing * 100).toFixed(1) : 0 }}%
              </span>
            </div>
            <div class="summary-item">
              <span class="label">节奏偏差</span>
              <span class="value" :class="{ positive: pacingData && pacingData.deviation > 0, negative: pacingData && pacingData.deviation < 0 }">
                {{ pacingData ? (pacingData.deviation > 0 ? '+' : '') + (pacingData.deviation * 100).toFixed(1) : 0 }}%
              </span>
            </div>
            <div class="summary-item">
              <span class="label">剩余天数</span>
              <span class="value">{{ pacingData?.remainingDays || 0 }} 天</span>
            </div>
            <div class="summary-item">
              <span class="label">剩余预算</span>
              <span class="value" :class="{ warning: pacingData && pacingData.remainingBudget < 0 }">
                {{ formatCurrency(pacingData?.remainingBudget || 0) }}
              </span>
            </div>
          </div>
        </el-card>
      </div>

      <div class="charts-container">
        <el-card>
          <div ref="chartRef" style="width: 100%; height: 400px;"></div>
        </el-card>

        <el-card>
          <div id="daily-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </div>

      <div class="daily-breakdown">
        <el-card>
          <template #header>
            <span>日报明细</span>
          </template>
          
          <el-table :data="dailyChartData" style="width: 100%">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column label="预算" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.budget) }}
              </template>
            </el-table-column>
            <el-table-column label="消耗" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.spent) }}
              </template>
            </el-table-column>
            <el-table-column label="消耗率" width="120">
              <template #default="{ row }">
                <el-tag :type="row.rate > 100 ? 'danger' : row.rate > 80 ? 'warning' : 'success'">
                  {{ row.rate.toFixed(1) }}%
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="进度">
              <template #default="{ row }">
                <el-progress :percentage="Math.min(100, row.rate)" :stroke-width="10" :show-text="false" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pacing-page {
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

.pacing-summary {
  margin-bottom: 20px;
}

.summary-card :deep(.el-card__body) {
  padding: 20px;
}

.summary-content {
  display: flex;
  justify-content: space-around;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.summary-item .label {
  font-size: 14px;
  color: #909399;
}

.summary-item .value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.summary-item .value.fast {
  color: #F56C6C;
}

.summary-item .value.slow {
  color: #E6A23C;
}

.summary-item .value.positive {
  color: #F56C6C;
}

.summary-item .value.negative {
  color: #67C23A;
}

.summary-item .value.warning {
  color: #F56C6C;
}

.charts-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.daily-breakdown :deep(.el-card__body) {
  padding: 0;
}
</style>
