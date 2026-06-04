<template>
  <el-card class="express-card" shadow="never">
    <div class="card-header">
      <div class="express-no">{{ express.expressNo }}</div>
      <ExpressStatusTag :status="express.status" />
    </div>
    
    <div class="card-body">
      <div class="info-row">
        <span class="label">收件人</span>
        <span class="value">{{ express.recipientName }}</span>
      </div>
      <div class="info-row">
        <span class="label">目标楼栋</span>
        <span class="value">{{ express.buildingName }}</span>
      </div>
      <div class="info-row">
        <span class="label">物品信息</span>
        <span class="value">{{ express.itemInfo }}</span>
      </div>
      <div class="info-row">
        <span class="label">重量</span>
        <span class="value">{{ express.weight }} kg</span>
      </div>
      <div v-if="express.staffName" class="info-row">
        <span class="label">配送员</span>
        <span class="value">{{ express.staffName }}</span>
      </div>
      <div class="info-row">
        <span class="label">入库时间</span>
        <span class="value">{{ express.storageTime }}</span>
      </div>
    </div>

    <!-- $slots：Vue 内置全局属性，用来判断父组件是否传递了对应插槽内容；
如果父组件没有使用 footer 插槽，就不渲染整个底部区域，避免多出空白分割线； -->
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer"></slot>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { ExpressVO } from '@/types/express'
import ExpressStatusTag from './ExpressStatusTag.vue'

//父组件接收的 props，类型为 ExpressVO
defineProps<{
  express: ExpressVO
}>()

// 可以向外触发一个名叫 sign 的自定义事件，触发时还可以携带一个 number 类型的 ID 参数
defineEmits<{
  (e: 'sign', id: number): void
}>()
</script>

<style scoped>
.express-card {
  transition: all 0.3s ease;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f3f4f6;
}

.express-no {
  font-family: monospace;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.card-body {
  padding: 4px 0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 13px;
  color: #6b7280;
}

.value {
  font-size: 13px;
  color: #1f2937;
  font-weight: 500;
}

.card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>