<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { formatCurrency, generateId } from '../utils/format'
import type { ThresholdRule } from '../types'

const store = usePacingStore()
const dialogVisible = ref(false)
const editingRule = ref<ThresholdRule | null>(null)

const form = ref({
  name: '',
  fastThreshold: 1.2,
  slowThreshold: 0.8,
  cpaUpperLimit: 100,
  cpaTarget: 60,
  alertEnabled: true,
  campaignId: ''
})

const globalRules = computed(() => 
  store.thresholdRules.filter(r => !r.campaignId)
)

const campaignRules = computed(() => 
  store.thresholdRules.filter(r => r.campaignId)
)

function openAddDialog(campaignId?: string) {
  editingRule.value = null
  form.value = {
    name: '',
    fastThreshold: 1.2,
    slowThreshold: 0.8,
    cpaUpperLimit: 100,
    cpaTarget: 60,
    alertEnabled: true,
    campaignId: campaignId || ''
  }
  dialogVisible.value = true
}

function openEditDialog(rule: ThresholdRule) {
  editingRule.value = rule
  form.value = {
    name: rule.name,
    fastThreshold: rule.fastThreshold,
    slowThreshold: rule.slowThreshold,
    cpaUpperLimit: rule.cpaUpperLimit,
    cpaTarget: rule.cpaTarget,
    alertEnabled: rule.alertEnabled,
    campaignId: rule.campaignId || ''
  }
  dialogVisible.value = true
}

function saveRule() {
  const rule: ThresholdRule = {
    id: editingRule.value?.id || generateId('rule'),
    name: form.value.name,
    fastThreshold: form.value.fastThreshold,
    slowThreshold: form.value.slowThreshold,
    cpaUpperLimit: form.value.cpaUpperLimit,
    cpaTarget: form.value.cpaTarget,
    alertEnabled: form.value.alertEnabled,
    campaignId: form.value.campaignId || undefined
  }

  if (editingRule.value) {
    store.updateThresholdRule(rule)
  } else {
    store.addThresholdRule(rule)
  }

  dialogVisible.value = false
}

function deleteRule(id: string) {
  store.thresholdRules.filter(r => r.id !== id)
}
</script>

<template>
  <div class="threshold-page">
    <div class="page-header">
      <h3>阈值配置</h3>
    </div>

    <div class="threshold-intro">
      <el-alert
        title="阈值规则说明"
        type="info"
        :closable="false"
      >
        <template #default>
          <div class="alert-content">
            <p><strong>过快线：</strong>当消耗速度超过理想节奏的此比例时，触发"过快"预警（默认 120%）</p>
            <p><strong>过慢线：</strong>当消耗速度低于理想节奏的此比例时，触发"过慢"预警（默认 80%）</p>
            <p><strong>CPA 上限：</strong>超过此值时触发"CPA 过高"预警</p>
            <p><strong>CPA 目标：</strong>用于计算 CPA 偏离度</p>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="threshold-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>全局阈值规则</span>
            <el-button size="small" type="primary" @click="openAddDialog()">添加全局规则</el-button>
          </div>
        </template>

        <el-table :data="globalRules" style="width: 100%">
          <el-table-column prop="name" label="规则名称" width="150" />
          <el-table-column label="过快线" width="100">
            <template #default="{ row }">
              {{ (row.fastThreshold * 100).toFixed(0) }}%
            </template>
          </el-table-column>
          <el-table-column label="过慢线" width="100">
            <template #default="{ row }">
              {{ (row.slowThreshold * 100).toFixed(0) }}%
            </template>
          </el-table-column>
          <el-table-column label="CPA 目标" width="120">
            <template #default="{ row }">
              {{ formatCurrency(row.cpaTarget) }}
            </template>
          </el-table-column>
          <el-table-column label="CPA 上限" width="120">
            <template #default="{ row }">
              {{ formatCurrency(row.cpaUpperLimit) }}
            </template>
          </el-table-column>
          <el-table-column label="预警启用" width="100">
            <template #default="{ row }">
              <el-tag :type="row.alertEnabled ? 'success' : 'info'">
                {{ row.alertEnabled ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button text size="small" @click="openEditDialog(row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="globalRules.length === 0" description="暂无全局规则" />
      </el-card>
    </div>

    <div class="threshold-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>活动专属规则</span>
          </div>
        </template>

        <div v-if="store.campaigns.length === 0" class="empty-campaigns">
          <el-empty description="暂无活动" />
        </div>

        <div v-else class="campaign-rules">
          <div v-for="campaign in store.campaigns" :key="campaign.id" class="campaign-rule-item">
            <div class="campaign-rule-header">
              <span class="campaign-name">{{ campaign.name }}</span>
              <el-button 
                v-if="!campaignRules.find(r => r.campaignId === campaign.id)"
                size="small" 
                type="primary"
                plain
                @click="openAddDialog(campaign.id)"
              >
                添加专属规则
              </el-button>
            </div>

            <div v-if="campaignRules.find(r => r.campaignId === campaign.id)" class="rule-details">
              <el-table :data="campaignRules.filter(r => r.campaignId === campaign.id)" style="width: 100%">
                <el-table-column prop="name" label="规则名称" width="150" />
                <el-table-column label="过快线" width="100">
                  <template #default="{ row }">
                    {{ (row.fastThreshold * 100).toFixed(0) }}%
                  </template>
                </el-table-column>
                <el-table-column label="过慢线" width="100">
                  <template #default="{ row }">
                    {{ (row.slowThreshold * 100).toFixed(0) }}%
                  </template>
                </el-table-column>
                <el-table-column label="CPA 目标" width="120">
                  <template #default="{ row }">
                    {{ formatCurrency(row.cpaTarget) }}
                  </template>
                </el-table-column>
                <el-table-column label="CPA 上限" width="120">
                  <template #default="{ row }">
                    {{ formatCurrency(row.cpaUpperLimit) }}
                  </template>
                </el-table-column>
                <el-table-column label="预警启用" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.alertEnabled ? 'success' : 'info'">
                      {{ row.alertEnabled ? '启用' : '禁用' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button text size="small" @click="openEditDialog(row)">编辑</el-button>
                    <el-button text size="small" type="danger" @click="deleteRule(row.id)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="dialogVisible" :title="editingRule ? '编辑阈值规则' : '添加阈值规则'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="规则名称">
          <el-input v-model="form.name" placeholder="请输入规则名称" />
        </el-form-item>

        <el-form-item v-if="store.campaigns.length > 0" label="适用活动">
          <el-select v-model="form.campaignId" placeholder="选择活动（留空为全局规则）" clearable style="width: 100%">
            <el-option v-for="c in store.campaigns" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="过快线">
          <div class="slider-with-value">
            <el-slider v-model="form.fastThreshold" :min="1.05" :max="1.5" :step="0.05" />
            <span>{{ (form.fastThreshold * 100).toFixed(0) }}%</span>
          </div>
          <div class="form-tip">超过此比例触发"过快"预警</div>
        </el-form-item>

        <el-form-item label="过慢线">
          <div class="slider-with-value">
            <el-slider v-model="form.slowThreshold" :min="0.5" :max="0.95" :step="0.05" />
            <span>{{ (form.slowThreshold * 100).toFixed(0) }}%</span>
          </div>
          <div class="form-tip">低于此比例触发"过慢"预警</div>
        </el-form-item>

        <el-form-item label="CPA 目标">
          <el-input-number v-model="form.cpaTarget" :min="0" :step="5" style="width: 100%" />
        </el-form-item>

        <el-form-item label="CPA 上限">
          <el-input-number v-model="form.cpaUpperLimit" :min="0" :step="10" style="width: 100%" />
        </el-form-item>

        <el-form-item label="预警启用">
          <el-switch v-model="form.alertEnabled" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRule">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.threshold-page {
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

.threshold-intro {
  margin-bottom: 20px;
}

.alert-content p {
  margin: 4px 0;
  font-size: 13px;
}

.threshold-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.slider-with-value {
  display: flex;
  align-items: center;
  gap: 12px;
}

.slider-with-value .el-slider {
  flex: 1;
}

.slider-with-value span {
  min-width: 45px;
  text-align: right;
  font-weight: 500;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.campaign-rules {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.campaign-rule-item {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.campaign-rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.campaign-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.empty-campaigns {
  padding: 40px 0;
}
</style>
