<template>
  <span :class="['express-status-tag', statusClass]">
    {{ statusText }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ExpressStatus } from '@/types/express'

const props = defineProps<{
  status: ExpressStatus
}>()

const statusText = computed(() => {
  switch (props.status) {
    case ExpressStatus.PENDING:
      return '待派送'
    case ExpressStatus.DELIVERING:
      return '派送中'
    case ExpressStatus.DELIVERED:
      return '已签收'
    case ExpressStatus.RETURNED:
      return '已退回'
    case ExpressStatus.STUCK:
      return '滞留'
    default:
      return '未知'
  }
})

const statusClass = computed(() => {
  switch (props.status) {
    case ExpressStatus.PENDING:
      return 'status-pending'
    case ExpressStatus.DELIVERING:
      return 'status-delivering'
    case ExpressStatus.DELIVERED:
      return 'status-delivered'
    case ExpressStatus.RETURNED:
      return 'status-returned'
    case ExpressStatus.STUCK:
      return 'status-stuck'
    default:
      return ''
  }
})
</script>

<style scoped>
.express-status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending {
  background-color: #fef3c7;
  color: #d97706;
}

.status-delivering {
  background-color: #dbeafe;
  color: #2563eb;
}

.status-delivered {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-returned {
  background-color: #fee2e2;
  color: #dc2626;
}

.status-stuck {
  background-color: #f3e8ff;
  color: #9333ea;
}
</style>