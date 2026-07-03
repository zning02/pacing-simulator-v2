<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency, generateId } from '../utils/format'
import type { Campaign } from '../types'

const store = usePacingStore()
const dialogVisible = ref(false)
const editingCampaign = ref<Campaign | null>(null)

const form = ref({
  name: '',
  objective: '商品销售' as Campaign['objective'],
  startDate: '',
  endDate: '',
  totalBudget: 0,
  dailyBudget: 0,
  status: '待投放' as Campaign['status']
})

const objectives = ['品牌曝光', '获取线索', '应用下载', '商品销售', '直播间推广']
const statusOptions = ['待投放', '投放中', '已暂停', '已结束']

const dateRange = computed({
  get: () => form.value.startDate && form.value.endDate 
    ? [form.value.startDate, form.value.endDate] as [string, string]
    : null,
  set: (val) => {
    if (val) {
      form.value.startDate = val[0]
      form.value.endDate = val[1]
    }
  }
})

const campaignStats = computed(() => {
  return store.campaigns.map(c => {
    const budgets = store.dailyBudgets.filter(b => b.campaignId === c.id)
    const spent = budgets.reduce((sum, b) => sum + b.spent, 0)
    const conversions = budgets.reduce((sum, b) => sum + b.conversions, 0)
    return {
      ...c,
      spent,
      conversions,
      cpa: conversions > 0 ? spent / conversions : 0
    }
  })
})

function openAddDialog() {
  editingCampaign.value = null
  form.value = {
    name: '',
    objective: '商品销售',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    totalBudget: 100000,
    dailyBudget: 3333,
    status: '待投放'
  }
  dialogVisible.value = true
}

function openEditDialog(campaign: Campaign) {
  editingCampaign.value = campaign
  form.value = {
    name: campaign.name,
    objective: campaign.objective,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    totalBudget: campaign.totalBudget,
    dailyBudget: campaign.dailyBudget,
    status: campaign.status
  }
  dialogVisible.value = true
}

function saveCampaign() {
  const now = new Date().toISOString()
  
  if (editingCampaign.value) {
    store.updateCampaign({
      ...editingCampaign.value,
      ...form.value,
      updatedAt: now
    })
  } else {
    const newCampaign: Campaign = {
      id: generateId('camp'),
      ...form.value,
      createdAt: now,
      updatedAt: now
    }
    store.addCampaign(newCampaign)
  }
  
  dialogVisible.value = false
}

function deleteCampaign(id: string) {
  store.deleteCampaign(id)
}

function selectCampaign(id: string) {
  store.selectCampaign(id)
}
</script>

<template>
  <div class="campaigns-page">
    <div class="page-header">
      <h3>活动管理</h3>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        新建活动
      </el-button>
    </div>

    <div class="campaigns-grid">
      <el-card 
        v-for="campaign in campaignStats" 
        :key="campaign.id" 
        class="campaign-card"
        :class="{ active: campaign.id === store.selectedCampaignId }"
        @click="selectCampaign(campaign.id)"
      >
        <div class="card-header">
          <div class="campaign-title">
            <span class="name">{{ campaign.name }}</span>
            <el-tag :type="campaign.status === '投放中' ? 'success' : campaign.status === '已暂停' ? 'warning' : 'info'" size="small">
              {{ campaign.status }}
            </el-tag>
          </div>
          <div class="campaign-actions" @click.stop>
            <el-button text size="small" @click="openEditDialog(campaign)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button text size="small" type="danger" @click="deleteCampaign(campaign.id)">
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
              <span class="stat-label">已消耗</span>
              <span class="stat-value spent">{{ formatCurrency(campaign.spent) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">转化</span>
              <span class="stat-value">{{ campaign.conversions }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">CPA</span>
              <span class="stat-value">{{ formatCurrency(campaign.cpa) }}</span>
            </div>
          </div>
        </div>

        <div class="campaign-progress">
          <el-progress 
            :percentage="Math.min(100, (campaign.spent / campaign.totalBudget) * 100)" 
            :stroke-width="8"
            :show-text="false"
          />
          <span class="progress-text">{{ ((campaign.spent / campaign.totalBudget) * 100).toFixed(1) }}%</span>
        </div>
      </el-card>
    </div>

    <el-dialog 
      v-model="dialogVisible" 
      :title="editingCampaign ? '编辑活动' : '新建活动'" 
      width="500px"
    >
      <el-form :model="form" label-width="100px">
        <el-form-item label="活动名称">
          <el-input v-model="form.name" placeholder="请输入活动名称" />
        </el-form-item>
        
        <el-form-item label="投放目标">
          <el-select v-model="form.objective" style="width: 100%">
            <el-option v-for="obj in objectives" :key="obj" :label="obj" :value="obj" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="投放周期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="总预算">
          <el-input-number v-model="form.totalBudget" :min="0" :step="1000" style="width: 100%" />
        </el-form-item>
        
        <el-form-item label="日预算">
          <el-input-number v-model="form.dailyBudget" :min="0" :step="100" style="width: 100%" />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option v-for="status in statusOptions" :key="status" :label="status" :value="status" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCampaign">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.campaigns-page {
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

.campaigns-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 16px;
}

.campaign-card {
  cursor: pointer;
  transition: all 0.2s;
}

.campaign-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.campaign-card.active {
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

.stat-value.spent {
  color: #409EFF;
}

.campaign-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.campaign-progress :deep(.el-progress) {
  flex: 1;
}

.progress-text {
  font-size: 12px;
  color: #909399;
  min-width: 40px;
  text-align: right;
}
</style>
