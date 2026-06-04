<template>
  <el-card class="inventory-card" :class="[`theme-${theme}`]">
    <div class="inventory-icon">
      <slot name="icon">
        <el-icon :size="32"><Box /></el-icon>
      </slot>
    </div>
    <div class="inventory-content">
      <div class="inventory-count">{{ count }}</div>
      <div class="inventory-label">{{ label }}</div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Box } from '@element-plus/icons-vue'


defineProps<{
  count: number
  label: string
  theme?: 'blue' | 'green' | 'yellow' | 'red'
}>()
</script>

<style scoped>
.inventory-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 12px;
}

.inventory-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inventory-content {
  flex: 1;
}

.inventory-count {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.inventory-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}

.theme-blue {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
}

.theme-blue .inventory-icon {
  background-color: #3b82f6;
  color: #fff;
}

.theme-blue .inventory-count {
  color: #1e40af;
}

.theme-green {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
}

.theme-green .inventory-icon {
  background-color: #22c55e;
  color: #fff;
}

.theme-green .inventory-count {
  color: #15803d;
}

.theme-yellow {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
}

.theme-yellow .inventory-icon {
  background-color: #f59e0b;
  color: #fff;
}

.theme-yellow .inventory-count {
  color: #d97706;
}

.theme-red {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
}

.theme-red .inventory-icon {
  background-color: #ef4444;
  color: #fff;
}

.theme-red .inventory-count {
  color: #dc2626;
}
</style>