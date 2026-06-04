<template>
  <el-select
    v-model="selectedValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :clearable="clearable"
    class="w-full"
    @change="handleChange"
  >
    <el-option
      v-for="building in buildingList"
      :key="building.id"
      :label="building.buildingName"
      :value="building.id"
    />
  </el-select>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useBuildingStore } from '@/stores/building'
import type { DormitoryBuilding } from '@/types/building'

//props 是只读的，修改需要中间变量
const props = defineProps<{
  modelValue?: number | null  // v-model 绑定的值（选中的楼宇ID）
  placeholder?: string        // 提示文字（可选）
  disabled?: boolean          // 是否禁用（可选）
  clearable?: boolean         // 是否可清空（可选）
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void 
  // 固定事件：更新 v-model 绑定的值
  
  (e: 'change', value: number | null): void            
  // 自定义事件：值改变时通知父组件
}>()

const buildingStore = useBuildingStore()
const buildingList = ref<DormitoryBuilding[]>([])
//中间变量
const selectedValue = ref<number | null>(props.modelValue ?? null)

watch(() => props.modelValue, (newVal) => {
  selectedValue.value = newVal ?? null
})

async function loadBuildings() {
  await buildingStore.getBuildings()
  buildingList.value = buildingStore.buildings
}

function handleChange(value: number | null) {
  emit('update:modelValue', value)
  emit('change', value)
}

onMounted(() => {
  loadBuildings()
})
</script>