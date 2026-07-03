<script setup lang="ts">
import { computed } from 'vue'
import type { RiskAlert } from '../types'
import { formatDateTime } from '../utils/format'

const props = defineProps<{
  alert: RiskAlert
}>()

const emit = defineEmits<{
  (e: 'acknowledge', id: string): void
}>()

const levelType = computed(() => {
  switch (props.alert.level) {
    case '高':
    case '紧急':
      return 'danger'
    case '中':
      return 'warning'
    default:
      return 'info'
  }
})

const typeIcon = computed(() => {
  switch (props.alert.type) {
    case '超耗':
      return 'Wallet'
    case '过快':
      return 'TopRight'
    case '过慢':
      return 'BottomLeft'
    case 'CPA过高':
      return 'TrendCharts'
    case '预算不足':
      return 'CreditCard'
    default:
      return 'Warning'
  }
})
</script>

<template>
  <el-card 
    class="alert-card"
    :class="{ unacknowledged: !alert.acknowledged, [alert.level]: true }"
  >
    <div class="alert-header">
      <div class="alert-type">
        <el-icon :size="20"><component :is="typeIcon" /></el-icon>
        <span>{{ alert.type }}</span>
      </div>
      <el-tag :type="levelType" size="small">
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
        @click="emit('acknowledge', alert.id)"
      >
        标记已读
      </el-button>
      <el-tag v-else type="success" size="small">已确认</el-tag>
    </div>
  </el-card>
</template>

<style scoped>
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
