export interface Campaign {
  id: string
  name: string
  objective: '品牌曝光' | '获取线索' | '应用下载' | '商品销售' | '直播间推广'
  startDate: string
  endDate: string
  totalBudget: number
  dailyBudget: number
  status: '投放中' | '已暂停' | '已结束' | '待投放'
  createdAt: string
  updatedAt: string
}

export interface DailyBudget {
  id: string
  campaignId: string
  date: string
  budget: number
  spent: number
  impressions: number
  clicks: number
  conversions: number
}

export interface ConsumptionPoint {
  id: string
  campaignId: string
  timestamp: string
  amount: number
  conversions: number
  impressions: number
  clicks: number
  hour: number
}

export interface SimulationPlan {
  id: string
  name: string
  description: string
  budgetChanges: BudgetChange[]
  createdAt: string
  status: '草稿' | '待审核' | '已通过' | '已拒绝'
  totalBudgetChange: number
  expectedCpaChange: number
}

export interface BudgetChange {
  date: string
  originalBudget: number
  newBudget: number
  changeAmount: number
  changeType: '增加' | '减少' | '保持'
}

export interface ThresholdRule {
  id: string
  name: string
  fastThreshold: number
  slowThreshold: number
  cpaUpperLimit: number
  cpaTarget: number
  alertEnabled: boolean
  campaignId?: string
}

export interface ConversionCost {
  id: string
  campaignId: string
  date: string
  cost: number
  conversions: number
  cpa: number
  trend: '上升' | '下降' | '平稳'
}

export interface RiskAlert {
  id: string
  campaignId: string
  type: '超耗' | '过快' | '过慢' | 'CPA过高' | 'CPA过低' | '预算不足' | '已暂停' | '平稳'
  level: '低' | '中' | '高' | '紧急'
  message: string
  suggestion: string
  createdAt: string
  acknowledged: boolean
}

export interface PacingData {
  idealPacing: number
  actualPacing: number
  deviation: number
  remainingDays: number
  remainingBudget: number
  projectedOverspend: number
  projectedUnderSpend: number
}

export interface SimulationResult {
  id: string
  planId: string
  campaignId: string
  startDate: string
  endDate: string
  dailyProjections: DailyProjection[]
  summary: {
    totalBudget: number
    expectedConversions: number
    expectedCpa: number
    riskLevel: '低' | '中' | '高'
    pacingDeviation: number
    overspendRisk: number
  }
}

export interface DailyProjection {
  date: string
  projectedSpend: number
  projectedConversions: number
  projectedCpa: number
  pacing: number
  risk?: RiskAlert
}

export interface DragAllocation {
  date: string
  currentBudget: number
  adjustedBudget: number
  delta: number
}
