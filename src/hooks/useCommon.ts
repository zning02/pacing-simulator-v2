import { ref, onMounted, onUnmounted } from 'vue'

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const data = ref<T>(defaultValue)
  
  function load() {
    try {
      const stored = localStorage.getItem(key)
      if (stored) {
        data.value = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Error loading from localStorage:', e)
    }
  }
  
  function save(value: T) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      data.value = value
    } catch (e) {
      console.error('Error saving to localStorage:', e)
    }
  }
  
  function remove() {
    localStorage.removeItem(key)
    data.value = defaultValue
  }
  
  onMounted(() => {
    load()
  })
  
  return {
    data,
    load,
    save,
    remove
  }
}

export function usePagination<T>(items: T[], pageSize: number = 10) {
  const currentPage = ref(1)
  const pageSizeOption = ref(pageSize)
  
  const totalPages = ref(Math.ceil(items.length / pageSizeOption.value))
  
  const paginatedItems = ref<T[]>([])
  
  function updatePaginatedItems() {
    const start = (currentPage.value - 1) * pageSizeOption.value
    const end = start + pageSizeOption.value
    paginatedItems.value = items.slice(start, end)
  }
  
  function nextPage() {
    if (currentPage.value < totalPages.value) {
      currentPage.value++
      updatePaginatedItems()
    }
  }
  
  function prevPage() {
    if (currentPage.value > 1) {
      currentPage.value--
      updatePaginatedItems()
    }
  }
  
  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      updatePaginatedItems()
    }
  }
  
  onMounted(() => {
    updatePaginatedItems()
  })
  
  return {
    currentPage,
    pageSize: pageSizeOption,
    totalPages,
    paginatedItems,
    nextPage,
    prevPage,
    goToPage,
    updatePaginatedItems
  }
}

export function useDebounce<T extends (...args: any[]) => any>(fn: T, delay: number = 300) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  
  function debounced(...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      fn(...args)
    }, delay)
  }
  
  function cancel() {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }
  
  return {
    debounced,
    cancel
  }
}

export function useMediaQuery(query: string) {
  const matches = ref(false)
  
  function handler(event: MediaQueryListEvent) {
    matches.value = event.matches
  }
  
  onMounted(() => {
    const mediaQuery = window.matchMedia(query)
    matches.value = mediaQuery.matches
    mediaQuery.addEventListener('change', handler)
  })
  
  onUnmounted(() => {
    const mediaQuery = window.matchMedia(query)
    mediaQuery.removeEventListener('change', handler)
  })
  
  return matches
}
