<script setup lang="ts">
const props = defineProps<{
  total: number
  current: number
  pageSize?: number
  layout?: string
}>()

const emit = defineEmits<{
  (e: 'update:current', page: number): void
  (e: 'update:pageSize', size: number): void
}>()

const pageSizes = [10, 20, 50, 100]
</script>

<template>
  <div class="pagination">
    <el-pagination
      :current-page="current"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      :layout="layout || 'total, sizes, prev, pager, next, jumper'"
      @current-change="emit('update:current', $event)"
      @size-change="emit('update:pageSize', $event)"
    />
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
</style>
