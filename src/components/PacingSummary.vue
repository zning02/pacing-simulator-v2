<script setup lang="ts">
import { computed } from 'vue'
import type { PacingData } from '../types'
import { formatCurrency } from '../utils/format'

const props = defineProps<{
  pacing: PacingData | null
}>()

const pacingStatus = computed(() => {
  if (!props.pacing) return null
  const deviation = props.pacing.deviation
  if (deviation > 0.15) return { text: '过快', color: '#F56C6C', type: 'danger' }
  if (deviation > 0.05) return { text: '略快', color: '#E6A23C', type: 'warning' }
  if (deviation < -0.15) return { text: '过慢', color: '#F56C6C', type: 'danger' }
  if (deviation < -0.05) return { text: '略慢', color: '#E6A23C', type: 'warning' }
  if (deviation === 0.05) return { text: '略快', color: '#E6A23C', type: 'warning' }
  if (deviation === -0.05) return { text: '略慢', color: '#E6A23C', type: 'warning' }
  return { text: '正常', color: '#67C23A', type: 'success' }
})

const hasPacing = computed(() => props.pacing !== null)
const pacingValue = computed(() => props.pacing!)
</script>

<template>
  <div class="pacing-summary">
    <div v-if="!hasPacing" class="empty-pacing">
      <el-empty description="暂无 Pacing 数据" />
    </div>
    
    <template v-else>
      <div class="pacing-progress">
        <div class="progress-label">
          <span>消耗进度</span>
          <span>{{ (pacingValue.actualPacing * 100).toFixed(1) }}% / {{ (pacingValue.idealPacing * 100).toFixed(1) }}% (理想)</span>
        </div>
        <el-progress 
          :percentage="Math.min(100, pacingValue.actualPacing * 100)" 
          :stroke-width="20"
          :format="() => `${(pacingValue.actualPacing * 100).toFixed(1)}%`"
        />
        <div class="ideal-line" :style="{ left: `${pacingValue.idealPacing * 100}%` }">
          <span>理想</span>
        </div>
      </div>

      <div class="pacing-metrics">
        <div class="metric-item">
          <span class="metric-label">剩余天数</span>
          <span class="metric-value">{{ pacingValue.remainingDays }} 天</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">节奏偏差</span>
          <span class="metric-value" :class="{ positive: pacingValue.deviation > 0, negative: pacingValue.deviation < 0 }">
            {{ pacingValue.deviation > 0 ? '+' : '' }}{{ (pacingValue.deviation * 100).toFixed(1) }}%
          </span>
        </div>
        <div class="metric-item">
          <span class="metric-label">预计超耗</span>
          <span class="metric-value warning">{{ formatCurrency(pacingValue.projectedOverspend) }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">预计省耗</span>
          <span class="metric-value success">{{ formatCurrency(pacingValue.projectedUnderSpend) }}</span>
        </div>
      </div>

      <div v-if="pacingStatus" class="pacing-status">
        <el-tag :type="pacingStatus.type">{{ pacingStatus.text }}</el-tag>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pacing-summary {
  padding: 16px;
}

.empty-pacing {
  padding: 20px 0;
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
  gap: 12px;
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
  font-size: 16px;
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

.pacing-status {
  margin-top: 16px;
  text-align: center;
}
</style>
