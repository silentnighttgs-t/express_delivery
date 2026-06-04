<template>
  <div class="express-timeline">
    <div class="timeline-item" :class="{ active: hasStorage }">
      <div class="timeline-dot" :class="{ filled: hasStorage }"></div>
      <div class="timeline-content">
        <div class="timeline-title">快件入库</div>
        <div v-if="express.storageTime" class="timeline-time">{{ express.storageTime }}</div>
      </div>
    </div>

    <div class="timeline-item" :class="{ active: hasAccept }">
      <div class="timeline-dot" :class="{ filled: hasAccept }"></div>
      <div class="timeline-content">
        <div class="timeline-title">配送员接单</div>
        <div v-if="express.staffName" class="timeline-time">{{ express.staffName }} 已接单</div>
      </div>
    </div>

    <div class="timeline-item" :class="{ active: hasDelivery }">
      <div class="timeline-dot" :class="{ filled: hasDelivery }"></div>
      <div class="timeline-content">
        <div class="timeline-title">派送中</div>
        <div v-if="express.deliveryTime" class="timeline-time">{{ express.deliveryTime }}</div>
      </div>
    </div>

    <div class="timeline-item" :class="{ active: hasSign }">
      <div class="timeline-dot" :class="{ filled: hasSign }"></div>
      <div class="timeline-content">
        <div class="timeline-title">已签收</div>
        <div v-if="express.signTime" class="timeline-time">{{ express.signTime }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ExpressVO } from '@/types/express'
import { ExpressStatus } from '@/types/express'

const props = defineProps<{
  express: ExpressVO
}>()

//单个 !：逻辑非（取反），会先把值转为布尔值，再翻转真假；
//连续两个 !：先取反、再取反，相当于「还原布尔结果」，最终只得到纯粹的 true 或 false。
//ccomputed依赖数据变化 自动执行
const hasStorage = computed(() => !!props.express.storageTime)
const hasAccept = computed(() => !!props.express.staffId)
const hasDelivery = computed(() => 
  props.express.status === ExpressStatus.DELIVERING || 
  props.express.status === ExpressStatus.DELIVERED
)
const hasSign = computed(() => props.express.status === ExpressStatus.DELIVERED)
</script>

<style scoped>
.express-timeline {
  padding: 16px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 20px;
  width: 2px;
  height: calc(100% + 4px);
  background-color: #e5e7eb;
}

.timeline-item:last-child::before {
  display: none;
}

.timeline-item.active::before {
  background-color: #3b82f6;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #e5e7eb;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px #e5e7eb;
  margin-right: 12px;
  flex-shrink: 0;
  z-index: 1;
}

.timeline-dot.filled {
  background-color: #3b82f6;
  box-shadow: 0 0 0 2px #dbeafe;
}

.timeline-content {
  flex: 1;
}

.timeline-title {
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 4px;
}

.timeline-time {
  font-size: 12px;
  color: #6b7280;
}

.timeline-item:not(.active) .timeline-title {
  color: #9ca3af;
}
</style>