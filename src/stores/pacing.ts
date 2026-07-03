import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Campaign, DailyBudget, SimulationPlan, ThresholdRule, ConversionCost, RiskAlert, PacingData } from '../types'
import * as storage from '../services/storage'
import { calculatePacing, generateRiskAlerts } from '../utils/calculations'

export const usePacingStore = defineStore('pacing', () => {
  const campaigns = ref<Campaign[]>([])
  const dailyBudgets = ref<DailyBudget[]>([])
  const simulationPlans = ref<SimulationPlan[]>([])
  const thresholdRules = ref<ThresholdRule[]>([])
  const conversionCosts = ref<ConversionCost[]>([])
  const riskAlerts = ref<RiskAlert[]>([])
  
  const selectedCampaignId = ref<string | null>(null)
  const isLoading = ref(false)

  const selectedCampaign = computed(() => 
    campaigns.value.find(c => c.id === selectedCampaignId.value)
  )

  const activeCampaigns = computed(() => 
    campaigns.value.filter(c => c.status === '投放中')
  )

  const campaignDailyBudgets = computed(() => 
    dailyBudgets.value.filter(b => b.campaignId === selectedCampaignId.value)
  )

  const campaignConversionCosts = computed(() =>
    conversionCosts.value.filter(c => c.campaignId === selectedCampaignId.value)
  )

  const campaignRiskAlerts = computed(() =>
    riskAlerts.value.filter(a => a.campaignId === selectedCampaignId.value)
  )

  const campaignPacingData = computed((): PacingData | null => {
    if (!selectedCampaign.value) return null
    return calculatePacing(
      selectedCampaign.value,
      dailyBudgets.value,
      new Date().toISOString().split('T')[0]
    )
  })

  const campaignThresholdRule = computed(() => {
    if (!selectedCampaignId.value) return thresholdRules.value.find(r => !r.campaignId)
    return thresholdRules.value.find(r => r.campaignId === selectedCampaignId.value) 
      || thresholdRules.value.find(r => !r.campaignId)
  })

  const unacknowledgedAlerts = computed(() => 
    riskAlerts.value.filter(a => !a.acknowledged)
  )

  const currentCpa = computed(() => {
    const costs = campaignConversionCosts.value
    if (costs.length === 0) return 0
    const latest = costs.sort((a, b) => b.date.localeCompare(a.date))[0]
    return latest.cpa
  })

  function loadAllData() {
    isLoading.value = true
    try {
      campaigns.value = storage.campaignService.getAll()
      dailyBudgets.value = storage.dailyBudgetService.getAll()
      simulationPlans.value = storage.simulationPlanService.getAll()
      thresholdRules.value = storage.thresholdRuleService.getAll()
      conversionCosts.value = storage.conversionCostService.getAll()
      riskAlerts.value = storage.riskAlertService.getAll()

      if (campaigns.value.length > 0 && !selectedCampaignId.value) {
        selectedCampaignId.value = campaigns.value[0].id
      }
    } finally {
      isLoading.value = false
    }
  }

  function initializeSeedData() {
    storage.initializeData()
    loadAllData()
  }

  function selectCampaign(id: string) {
    selectedCampaignId.value = id
  }

  function addCampaign(campaign: Campaign) {
    storage.campaignService.save(campaign)
    campaigns.value = storage.campaignService.getAll()
  }

  function updateCampaign(campaign: Campaign) {
    storage.campaignService.save(campaign)
    campaigns.value = storage.campaignService.getAll()
  }

  function deleteCampaign(id: string) {
    storage.campaignService.delete(id)
    campaigns.value = storage.campaignService.getAll()
    if (selectedCampaignId.value === id) {
      selectedCampaignId.value = campaigns.value[0]?.id || null
    }
  }

  function addDailyBudget(budget: DailyBudget) {
    storage.dailyBudgetService.save(budget)
    dailyBudgets.value = storage.dailyBudgetService.getAll()
  }

  function updateDailyBudget(budget: DailyBudget) {
    storage.dailyBudgetService.save(budget)
    dailyBudgets.value = storage.dailyBudgetService.getAll()
  }

  function addSimulationPlan(plan: SimulationPlan) {
    storage.simulationPlanService.save(plan)
    simulationPlans.value = storage.simulationPlanService.getAll()
  }

  function updateSimulationPlan(plan: SimulationPlan) {
    storage.simulationPlanService.save(plan)
    simulationPlans.value = storage.simulationPlanService.getAll()
  }

  function deleteSimulationPlan(id: string) {
    storage.simulationPlanService.delete(id)
    simulationPlans.value = storage.simulationPlanService.getAll()
  }

  function updatePlanStatus(id: string, status: SimulationPlan['status']) {
    storage.simulationPlanService.updateStatus(id, status)
    simulationPlans.value = storage.simulationPlanService.getAll()
  }

  function addThresholdRule(rule: ThresholdRule) {
    storage.thresholdRuleService.save(rule)
    thresholdRules.value = storage.thresholdRuleService.getAll()
  }

  function updateThresholdRule(rule: ThresholdRule) {
    storage.thresholdRuleService.save(rule)
    thresholdRules.value = storage.thresholdRuleService.getAll()
  }

  function acknowledgeAlert(id: string) {
    storage.riskAlertService.acknowledge(id)
    riskAlerts.value = storage.riskAlertService.getAll()
  }

  function generateAlertsForCampaign(campaignId: string) {
    const campaign = campaigns.value.find(c => c.id === campaignId)
    if (!campaign) return

    const rule = thresholdRules.value.find(r => r.campaignId === campaignId) 
      || thresholdRules.value.find(r => !r.campaignId)
    if (!rule) return

    const pacing = calculatePacing(campaign, dailyBudgets.value, new Date().toISOString().split('T')[0])
    const costs = conversionCosts.value.filter(c => c.campaignId === campaignId)
    const currentCpa = costs.length > 0 
      ? costs.sort((a, b) => b.date.localeCompare(a.date))[0].cpa 
      : 0

    const newAlerts = generateRiskAlerts(campaign, pacing, currentCpa, rule)
    newAlerts.forEach(alert => storage.riskAlertService.save(alert))
    riskAlerts.value = storage.riskAlertService.getAll()
  }

  return {
    campaigns,
    dailyBudgets,
    simulationPlans,
    thresholdRules,
    conversionCosts,
    riskAlerts,
    selectedCampaignId,
    isLoading,
    selectedCampaign,
    activeCampaigns,
    campaignDailyBudgets,
    campaignConversionCosts,
    campaignRiskAlerts,
    campaignPacingData,
    campaignThresholdRule,
    unacknowledgedAlerts,
    currentCpa,
    loadAllData,
    initializeSeedData,
    selectCampaign,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    addDailyBudget,
    updateDailyBudget,
    addSimulationPlan,
    updateSimulationPlan,
    deleteSimulationPlan,
    updatePlanStatus,
    addThresholdRule,
    updateThresholdRule,
    acknowledgeAlert,
    generateAlertsForCampaign
  }
})
