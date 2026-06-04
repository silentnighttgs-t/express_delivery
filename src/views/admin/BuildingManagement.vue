<template>
  <div class="building-management-page">
    <div class="page-header">
      <h2>楼栋管理</h2>
      <el-button type="primary" @click="showAddModal = true">添加楼栋</el-button>
    </div>

    <el-card class="table-card">
      <el-table :data="buildings" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="buildingName" label="楼栋名称" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <span :class="['status-tag', scope.row.status === 1 ? 'status-active' : 'status-disabled']">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button
              size="small"
              :type="scope.row.status === 1 ? 'warning' : 'success'"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="editBuilding ? '编辑楼栋' : '添加楼栋'" v-model="showAddModal" width="400px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="楼栋名称" prop="buildingName">
          <el-input v-model="form.buildingName" placeholder="如：1号楼" />
        </el-form-item>
        <el-form-item label="宿舍区">
          <el-input v-model="form.area" placeholder="如：东区（选填）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useBuildingStore } from '../../stores/building'
import type { DormitoryBuilding } from '@/types/building'
import { message } from '@/utils/message'


const buildingStore = useBuildingStore()

//基本类型用ref，复杂类型用reactive
//reactive不用写value，ref需要写value
const buildings = ref<DormitoryBuilding[]>([])
const showAddModal = ref(false)
const editBuilding = ref<DormitoryBuilding | null>(null)
const formRef = ref()
const saving = ref(false)

const form = reactive({
  buildingName: '',
  area: ''
})

const rules = {
  buildingName: [{ required: true, message: '请输入楼栋名称', trigger: 'blur' }]
}

async function loadBuildings() {
  try {
    const response = await buildingStore.getBuildings()
    if (response.code === 200) {
      buildings.value = buildingStore.buildings
    }
  } catch (error) {
    message.error('获取楼栋列表失败')
  }
}

function handleEdit(building: DormitoryBuilding) {
  editBuilding.value = building
  form.buildingName = building.buildingName
  showAddModal.value = true
}

function handleToggleStatus(building: DormitoryBuilding) {
  const newStatus = building.status === 1 ? 0 : 1
  message.confirm(`确定要${newStatus === 1 ? '启用' : '禁用'}该楼栋吗？`).then(async () => {
    try {
      const response = await buildingStore.updateBuilding(building.id, 
      { buildingName: building.buildingName,
        status: newStatus })
      if (response.code === 200) {
        message.success('操作成功')
        loadBuildings()
      } else {
        message.error(response.message)
      }
    } catch (error) {
      message.error('操作失败')
    }
  })
}

async function handleSave() {
  if (!formRef.value) return
  await formRef.value.validate()
  saving.value = true
  try {
    let response
    if (editBuilding.value) {
      response = await buildingStore.updateBuilding(editBuilding.value.id, form)
    } else {
      response = await buildingStore.addBuilding(form)
    }
    if (response.code === 200) {
      message.success('保存成功')
      showAddModal.value = false
      editBuilding.value = null
      form.buildingName = ''
      loadBuildings()
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadBuildings()
})
</script>

<style scoped>
.building-management-page {
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.table-card {
  padding: 20px;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-active {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-disabled {
  background-color: #f3f4f6;
  color: #6b7280;
}
</style>