import { computed } from 'vue'
import { usePacingStore } from '../stores/pacing'
import { calculatePacing } from '../utils/calculations'
import type { PacingData } from '../types'

export function useCampaign(campaignId?: string) {
  const store = usePacingStore()
  
  const campaign = computed(() => {
    const id = campaignId || store.selectedCampaignId
    return store.campaigns.find(c => c.id === id)
  })
  
  const dailyBudgets = computed(() => {
    if (!campaign.value) return []
    return store.dailyBudgets.filter(b => b.campaignId === campaign.value!.id)
  })
  
  const pacingData = computed((): PacingData | null => {
    if (!campaign.value) return null
    return calculatePacing(
      campaign.value,
      store.dailyBudgets,
      new Date().toISOString().split('T')[0]
    )
  })
  
  const totalSpent = computed(() => {
    return dailyBudgets.value.reduce((sum, b) => sum + b.spent, 0)
  })
  
  const totalConversions = computed(() => {
    return dailyBudgets.value.reduce((sum, b) => sum + b.conversions, 0)
  })
  
  const averageCpa = computed(() => {
    if (totalConversions.value === 0) return 0
    return totalSpent.value / totalConversions.value
  })
  
  const riskAlerts = computed(() => {
    if (!campaign.value) return []
    return store.riskAlerts.filter(a => a.campaignId === campaign.value!.id)
  })
  
  const unacknowledgedAlerts = computed(() => {
    return riskAlerts.value.filter(a => !a.acknowledged)
  })
  
  return {
    campaign,
    dailyBudgets,
    pacingData,
    totalSpent,
    totalConversions,
    averageCpa,
    riskAlerts,
    unacknowledgedAlerts
  }
}
