import type { Campaign, DailyBudget, ConsumptionPoint, SimulationPlan, ThresholdRule, ConversionCost, RiskAlert } from '../types'

export const seedCampaigns: Campaign[] = [
  {
    id: 'camp_001',
    name: '618大促-女装专场',
    objective: '商品销售',
    startDate: '2026-05-01',
    endDate: '2026-06-20',
    totalBudget: 300000,
    dailyBudget: 10000,
    status: '投放中',
    createdAt: '2026-04-25T10:00:00Z',
    updatedAt: '2026-05-20T15:30:00Z'
  },
  {
    id: 'camp_002',
    name: '品牌曝光-新品首发',
    objective: '品牌曝光',
    startDate: '2026-05-10',
    endDate: '2026-06-10',
    totalBudget: 200000,
    dailyBudget: 6667,
    status: '投放中',
    createdAt: '2026-05-05T09:00:00Z',
    updatedAt: '2026-05-18T11:20:00Z'
  },
  {
    id: 'camp_003',
    name: '线索获取-课程促销',
    objective: '获取线索',
    startDate: '2026-05-15',
    endDate: '2026-06-15',
    totalBudget: 150000,
    dailyBudget: 5000,
    status: '投放中',
    createdAt: '2026-05-10T14:00:00Z',
    updatedAt: '2026-05-21T16:45:00Z'
  },
  {
    id: 'camp_004',
    name: '应用下载-游戏推广',
    objective: '应用下载',
    startDate: '2026-05-01',
    endDate: '2026-05-31',
    totalBudget: 100000,
    dailyBudget: 3226,
    status: '已暂停',
    createdAt: '2026-04-28T08:00:00Z',
    updatedAt: '2026-05-15T10:00:00Z'
  },
  {
    id: 'camp_005',
    name: '直播间推广-美妆专场',
    objective: '直播间推广',
    startDate: '2026-05-20',
    endDate: '2026-06-05',
    totalBudget: 80000,
    dailyBudget: 4706,
    status: '投放中',
    createdAt: '2026-05-18T12:00:00Z',
    updatedAt: '2026-05-22T09:00:00Z'
  },
  {
    id: 'camp_006',
    name: '五一劳动节促销',
    objective: '商品销售',
    startDate: '2026-04-28',
    endDate: '2026-05-05',
    totalBudget: 50000,
    dailyBudget: 6250,
    status: '已结束',
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-05-06T10:00:00Z'
  },
  {
    id: 'camp_007',
    name: '会员日特惠活动',
    objective: '商品销售',
    startDate: '2026-05-25',
    endDate: '2026-06-25',
    totalBudget: 250000,
    dailyBudget: 8065,
    status: '待投放',
    createdAt: '2026-05-22T08:00:00Z',
    updatedAt: '2026-05-22T08:00:00Z'
  }
]

export const seedDailyBudgets: DailyBudget[] = [
  { id: 'db_001', campaignId: 'camp_001', date: '2026-05-20', budget: 10000, spent: 8200, impressions: 245000, clicks: 4850, conversions: 168 },
  { id: 'db_002', campaignId: 'camp_001', date: '2026-05-21', budget: 10000, spent: 9500, impressions: 280000, clicks: 5600, conversions: 195 },
  { id: 'db_003', campaignId: 'camp_001', date: '2026-05-22', budget: 10000, spent: 7800, impressions: 235000, clicks: 4600, conversions: 158 },
  { id: 'db_004', campaignId: 'camp_002', date: '2026-05-20', budget: 6667, spent: 5200, impressions: 180000, clicks: 3200, conversions: 85 },
  { id: 'db_005', campaignId: 'camp_002', date: '2026-05-21', budget: 6667, spent: 6100, impressions: 195000, clicks: 3600, conversions: 92 },
  { id: 'db_006', campaignId: 'camp_002', date: '2026-05-22', budget: 6667, spent: 4800, impressions: 165000, clicks: 2900, conversions: 76 },
  { id: 'db_007', campaignId: 'camp_003', date: '2026-05-20', budget: 5000, spent: 4200, impressions: 125000, clicks: 2800, conversions: 145 },
  { id: 'db_008', campaignId: 'camp_003', date: '2026-05-21', budget: 5000, spent: 4600, impressions: 138000, clicks: 3100, conversions: 162 },
  { id: 'db_009', campaignId: 'camp_003', date: '2026-05-22', budget: 5000, spent: 3800, impressions: 112000, clicks: 2500, conversions: 128 },
  { id: 'db_010', campaignId: 'camp_004', date: '2026-05-20', budget: 3226, spent: 2800, impressions: 95000, clicks: 2100, conversions: 320 },
  { id: 'db_011', campaignId: 'camp_004', date: '2026-05-21', budget: 3226, spent: 3100, impressions: 102000, clicks: 2300, conversions: 345 },
  { id: 'db_012', campaignId: 'camp_004', date: '2026-05-22', budget: 3226, spent: 2200, impressions: 78000, clicks: 1700, conversions: 255 },
  { id: 'db_013', campaignId: 'camp_005', date: '2026-05-20', budget: 4706, spent: 3800, impressions: 145000, clicks: 3200, conversions: 86 },
  { id: 'db_014', campaignId: 'camp_005', date: '2026-05-21', budget: 4706, spent: 4200, impressions: 158000, clicks: 3500, conversions: 95 },
  { id: 'db_015', campaignId: 'camp_005', date: '2026-05-22', budget: 4706, spent: 3500, impressions: 132000, clicks: 2900, conversions: 78 },
  { id: 'db_016', campaignId: 'camp_001', date: '2026-05-19', budget: 10000, spent: 11000, impressions: 325000, clicks: 6500, conversions: 225 },
  { id: 'db_017', campaignId: 'camp_001', date: '2026-05-18', budget: 10000, spent: 10500, impressions: 310000, clicks: 6200, conversions: 215 },
  { id: 'db_018', campaignId: 'camp_002', date: '2026-05-19', budget: 6667, spent: 5800, impressions: 188000, clicks: 3400, conversions: 88 },
  { id: 'db_019', campaignId: 'camp_003', date: '2026-05-19', budget: 5000, spent: 4900, impressions: 145000, clicks: 3250, conversions: 170 },
  { id: 'db_020', campaignId: 'camp_005', date: '2026-05-19', budget: 4706, spent: 4000, impressions: 152000, clicks: 3350, conversions: 90 }
]

export const seedConsumptionPoints: ConsumptionPoint[] = [
  { id: 'cp_001', campaignId: 'camp_001', timestamp: '2026-05-22T08:00:00Z', amount: 450, conversions: 15, impressions: 12000, clicks: 240, hour: 8 },
  { id: 'cp_002', campaignId: 'camp_001', timestamp: '2026-05-22T10:00:00Z', amount: 680, conversions: 22, impressions: 18000, clicks: 360, hour: 10 },
  { id: 'cp_003', campaignId: 'camp_001', timestamp: '2026-05-22T12:00:00Z', amount: 920, conversions: 30, impressions: 24000, clicks: 480, hour: 12 },
  { id: 'cp_004', campaignId: 'camp_001', timestamp: '2026-05-22T14:00:00Z', amount: 850, conversions: 28, impressions: 22000, clicks: 440, hour: 14 },
  { id: 'cp_005', campaignId: 'camp_001', timestamp: '2026-05-22T16:00:00Z', amount: 780, conversions: 25, impressions: 20000, clicks: 400, hour: 16 },
  { id: 'cp_006', campaignId: 'camp_001', timestamp: '2026-05-22T18:00:00Z', amount: 1100, conversions: 36, impressions: 28000, clicks: 560, hour: 18 },
  { id: 'cp_007', campaignId: 'camp_001', timestamp: '2026-05-22T20:00:00Z', amount: 1250, conversions: 41, impressions: 32000, clicks: 640, hour: 20 },
  { id: 'cp_008', campaignId: 'camp_001', timestamp: '2026-05-22T22:00:00Z', amount: 820, conversions: 27, impressions: 21000, clicks: 420, hour: 22 },
  { id: 'cp_009', campaignId: 'camp_002', timestamp: '2026-05-22T09:00:00Z', amount: 380, conversions: 10, impressions: 15000, clicks: 220, hour: 9 },
  { id: 'cp_010', campaignId: 'camp_002', timestamp: '2026-05-22T12:00:00Z', amount: 520, conversions: 14, impressions: 20000, clicks: 300, hour: 12 },
  { id: 'cp_011', campaignId: 'camp_002', timestamp: '2026-05-22T15:00:00Z', amount: 480, conversions: 12, impressions: 18000, clicks: 270, hour: 15 },
  { id: 'cp_012', campaignId: 'camp_002', timestamp: '2026-05-22T18:00:00Z', amount: 620, conversions: 16, impressions: 24000, clicks: 360, hour: 18 },
  { id: 'cp_013', campaignId: 'camp_002', timestamp: '2026-05-22T21:00:00Z', amount: 350, conversions: 9, impressions: 13500, clicks: 200, hour: 21 },
  { id: 'cp_014', campaignId: 'camp_003', timestamp: '2026-05-22T10:00:00Z', amount: 320, conversions: 18, impressions: 10000, clicks: 220, hour: 10 },
  { id: 'cp_015', campaignId: 'camp_003', timestamp: '2026-05-22T14:00:00Z', amount: 450, conversions: 25, impressions: 14000, clicks: 310, hour: 14 },
  { id: 'cp_016', campaignId: 'camp_003', timestamp: '2026-05-22T18:00:00Z', amount: 580, conversions: 32, impressions: 18000, clicks: 400, hour: 18 },
  { id: 'cp_017', campaignId: 'camp_003', timestamp: '2026-05-22T20:00:00Z', amount: 420, conversions: 23, impressions: 13000, clicks: 290, hour: 20 },
  { id: 'cp_018', campaignId: 'camp_005', timestamp: '2026-05-22T19:00:00Z', amount: 680, conversions: 18, impressions: 25000, clicks: 550, hour: 19 },
  { id: 'cp_019', campaignId: 'camp_005', timestamp: '2026-05-22T20:30:00Z', amount: 820, conversions: 22, impressions: 30000, clicks: 660, hour: 20 },
  { id: 'cp_020', campaignId: 'camp_005', timestamp: '2026-05-22T21:30:00Z', amount: 750, conversions: 20, impressions: 27500, clicks: 605, hour: 21 }
]

export const seedSimulationPlans: SimulationPlan[] = [
  {
    id: 'plan_001',
    name: '618大促预算上调方案',
    description: '针对618活动期间预算紧张情况，建议提升日预算20%',
    budgetChanges: [
      { date: '2026-05-23', originalBudget: 10000, newBudget: 12000, changeAmount: 2000, changeType: '增加' },
      { date: '2026-05-24', originalBudget: 10000, newBudget: 12000, changeAmount: 2000, changeType: '增加' },
      { date: '2026-05-25', originalBudget: 10000, newBudget: 15000, changeAmount: 5000, changeType: '增加' }
    ],
    createdAt: '2026-05-22T10:00:00Z',
    status: '待审核',
    totalBudgetChange: 9000,
    expectedCpaChange: -5.2
  },
  {
    id: 'plan_002',
    name: '控制成本预算下调方案',
    description: 'CPA偏高，需降低预算以控制成本',
    budgetChanges: [
      { date: '2026-05-23', originalBudget: 5000, newBudget: 4000, changeAmount: -1000, changeType: '减少' },
      { date: '2026-05-24', originalBudget: 5000, newBudget: 4000, changeAmount: -1000, changeType: '减少' }
    ],
    createdAt: '2026-05-21T14:00:00Z',
    status: '已通过',
    totalBudgetChange: -2000,
    expectedCpaChange: -12.5
  },
  {
    id: 'plan_003',
    name: '活动收尾预算调整',
    description: '活动即将结束，预算调整以消耗完为准',
    budgetChanges: [
      { date: '2026-05-23', originalBudget: 6667, newBudget: 8000, changeAmount: 1333, changeType: '增加' },
      { date: '2026-05-24', originalBudget: 6667, newBudget: 9000, changeAmount: 2333, changeType: '增加' }
    ],
    createdAt: '2026-05-20T09:00:00Z',
    status: '草稿',
    totalBudgetChange: 3666,
    expectedCpaChange: 3.8
  },
  {
    id: 'plan_004',
    name: '周末促销预算方案',
    description: '周末流量高峰，增加预算获取更多转化',
    budgetChanges: [
      { date: '2026-05-24', originalBudget: 10000, newBudget: 15000, changeAmount: 5000, changeType: '增加' },
      { date: '2026-05-25', originalBudget: 10000, newBudget: 15000, changeAmount: 5000, changeType: '增加' }
    ],
    createdAt: '2026-05-22T16:00:00Z',
    status: '待审核',
    totalBudgetChange: 10000,
    expectedCpaChange: -8.2
  }
]

export const seedThresholdRules: ThresholdRule[] = [
  {
    id: 'rule_001',
    name: '标准阈值规则',
    fastThreshold: 1.2,
    slowThreshold: 0.8,
    cpaUpperLimit: 80,
    cpaTarget: 50,
    alertEnabled: true,
    campaignId: 'camp_001'
  },
  {
    id: 'rule_002',
    name: '高价转化活动规则',
    fastThreshold: 1.15,
    slowThreshold: 0.85,
    cpaUpperLimit: 150,
    cpaTarget: 100,
    alertEnabled: true,
    campaignId: 'camp_003'
  },
  {
    id: 'rule_003',
    name: '下载类活动规则',
    fastThreshold: 1.25,
    slowThreshold: 0.75,
    cpaUpperLimit: 30,
    cpaTarget: 18,
    alertEnabled: true,
    campaignId: 'camp_004'
  },
  {
    id: 'rule_004',
    name: '直播间活动规则',
    fastThreshold: 1.1,
    slowThreshold: 0.9,
    cpaUpperLimit: 100,
    cpaTarget: 60,
    alertEnabled: true,
    campaignId: 'camp_005'
  },
  {
    id: 'rule_005',
    name: '默认全局规则',
    fastThreshold: 1.2,
    slowThreshold: 0.8,
    cpaUpperLimit: 100,
    cpaTarget: 60,
    alertEnabled: true
  }
]

export const seedConversionCosts: ConversionCost[] = [
  { id: 'cc_001', campaignId: 'camp_001', date: '2026-05-20', cost: 8200, conversions: 168, cpa: 48.81, trend: '平稳' },
  { id: 'cc_002', campaignId: 'camp_001', date: '2026-05-21', cost: 9500, conversions: 195, cpa: 48.72, trend: '下降' },
  { id: 'cc_003', campaignId: 'camp_001', date: '2026-05-22', cost: 7800, conversions: 158, cpa: 49.37, trend: '上升' },
  { id: 'cc_004', campaignId: 'camp_002', date: '2026-05-20', cost: 5200, conversions: 85, cpa: 61.18, trend: '平稳' },
  { id: 'cc_005', campaignId: 'camp_002', date: '2026-05-21', cost: 6100, conversions: 92, cpa: 66.30, trend: '上升' },
  { id: 'cc_006', campaignId: 'camp_002', date: '2026-05-22', cost: 4800, conversions: 76, cpa: 63.16, trend: '下降' },
  { id: 'cc_007', campaignId: 'camp_003', date: '2026-05-20', cost: 4200, conversions: 145, cpa: 28.97, trend: '平稳' },
  { id: 'cc_008', campaignId: 'camp_003', date: '2026-05-21', cost: 4600, conversions: 162, cpa: 28.40, trend: '下降' },
  { id: 'cc_009', campaignId: 'camp_003', date: '2026-05-22', cost: 3800, conversions: 128, cpa: 29.69, trend: '上升' },
  { id: 'cc_010', campaignId: 'camp_004', date: '2026-05-20', cost: 2800, conversions: 320, cpa: 8.75, trend: '平稳' },
  { id: 'cc_011', campaignId: 'camp_004', date: '2026-05-21', cost: 3100, conversions: 345, cpa: 8.99, trend: '上升' },
  { id: 'cc_012', campaignId: 'camp_004', date: '2026-05-22', cost: 2200, conversions: 255, cpa: 8.63, trend: '下降' },
  { id: 'cc_013', campaignId: 'camp_005', date: '2026-05-20', cost: 3800, conversions: 86, cpa: 44.19, trend: '平稳' },
  { id: 'cc_014', campaignId: 'camp_005', date: '2026-05-21', cost: 4200, conversions: 95, cpa: 44.21, trend: '平稳' },
  { id: 'cc_015', campaignId: 'camp_005', date: '2026-05-22', cost: 3500, conversions: 78, cpa: 44.87, trend: '上升' }
]

export const seedRiskAlerts: RiskAlert[] = [
  {
    id: 'alert_001',
    campaignId: 'camp_001',
    type: '超耗',
    level: '高',
    message: '5月19日单日消耗超预算10%，累计超耗500元',
    suggestion: '建议立即降低出价或调整预算分配，避免持续超耗',
    createdAt: '2026-05-20T09:00:00Z',
    acknowledged: false
  },
  {
    id: 'alert_002',
    campaignId: 'camp_001',
    type: '过快',
    level: '中',
    message: '当前消耗速度为理想节奏的115%，预计剩余天数不足',
    suggestion: '建议降低日预算10-15%，或等待自然消耗',
    createdAt: '2026-05-22T14:00:00Z',
    acknowledged: false
  },
  {
    id: 'alert_003',
    campaignId: 'camp_002',
    type: 'CPA过高',
    level: '高',
    message: 'CPA为66.30元，超过目标值32%，超过预警线',
    suggestion: '建议降低出价或优化投放时段，避免高成本转化',
    createdAt: '2026-05-22T10:00:00Z',
    acknowledged: false
  },
  {
    id: 'alert_004',
    campaignId: 'camp_002',
    type: '过慢',
    level: '低',
    message: '当前消耗速度为理想节奏的85%，略低于预期',
    suggestion: '可适当提高出价或增加预算',
    createdAt: '2026-05-22T16:00:00Z',
    acknowledged: true
  },
  {
    id: 'alert_005',
    campaignId: 'camp_003',
    type: '预算不足',
    level: '中',
    message: '剩余预算仅够支撑3天，当前消耗速度可能导致预算提前耗尽',
    suggestion: '建议追加预算或调整消耗节奏',
    createdAt: '2026-05-22T12:00:00Z',
    acknowledged: false
  },
  {
    id: 'alert_006',
    campaignId: 'camp_004',
    type: '已暂停',
    level: '低',
    message: '活动已于5月15日暂停，当前处于暂停状态',
    suggestion: '如需恢复投放，请重新启用活动',
    createdAt: '2026-05-15T10:00:00Z',
    acknowledged: true
  },
  {
    id: 'alert_007',
    campaignId: 'camp_005',
    type: '平稳',
    level: '低',
    message: '消耗节奏正常，CPA稳定在目标范围内',
    suggestion: '保持当前投放策略',
    createdAt: '2026-05-22T18:00:00Z',
    acknowledged: false
  }
]

export const seedData = {
  campaigns: seedCampaigns,
  dailyBudgets: seedDailyBudgets,
  consumptionPoints: seedConsumptionPoints,
  simulationPlans: seedSimulationPlans,
  thresholdRules: seedThresholdRules,
  conversionCosts: seedConversionCosts,
  riskAlerts: seedRiskAlerts
}
