<script setup lang="ts">
import { computed } from 'vue'
import type { Campaign } from '../types'
import { formatCurrency } from '../utils/format'

const props = defineProps<{
  campaign: Campaign
  selected?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', id: string): void
  (e: 'edit', campaign: Campaign): void
  (e: 'delete', id: string): void
}>()

const statusType = computed(() => {
  switch (props.campaign.status) {
    case '投放中': return 'success'
    case '已暂停': return 'warning'
    case '已结束': return 'info'
    default: return ''
  }
})
</script>

<template>
  <el-card 
    class="campaign-card"
    :class="{ selected }"
    @click="emit('select', campaign.id)"
  >
    <div class="card-header">
      <div class="campaign-title">
        <span class="name">{{ campaign.name }}</span>
        <el-tag :type="statusType" size="small">
          {{ campaign.status }}
        </el-tag>
      </div>
      <div class="campaign-actions" @click.stop>
        <el-button text size="small" @click="emit('edit', campaign)">
          <el-icon><Edit /></el-icon>
        </el-button>
        <el-button text size="small" type="danger" @click="emit('delete', campaign.id)">
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
    </div>
    
    <div class="campaign-body">
      <div class="campaign-meta">
        <div class="meta-item">
          <span class="label">目标</span>
          <span class="value">{{ campaign.objective }}</span>
        </div>
        <div class="meta-item">
          <span class="label">周期</span>
          <span class="value">{{ campaign.startDate }} ~ {{ campaign.endDate }}</span>
        </div>
      </div>

      <div class="campaign-stats">
        <div class="stat-item">
          <span class="stat-label">总预算</span>
          <span class="stat-value">{{ formatCurrency(campaign.totalBudget) }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">日预算</span>
          <span class="stat-value">{{ formatCurrency(campaign.dailyBudget) }}</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.campaign-card {
  cursor: pointer;
  transition: all 0.2s;
}

.campaign-card:hover {
  transform: translateY(-2px);
}

.campaign-card.selected {
  border: 2px solid #409EFF;
}

.campaign-card :deep(.el-card__body) {
  padding: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.campaign-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.campaign-title .name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.campaign-actions {
  display: flex;
  gap: 4px;
}

.campaign-body {
  margin-bottom: 12px;
}

.campaign-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-item .label {
  font-size: 12px;
  color: #909399;
}

.meta-item .value {
  font-size: 13px;
  color: #606266;
}

.campaign-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 11px;
  color: #909399;
}

.stat-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}
</style>
