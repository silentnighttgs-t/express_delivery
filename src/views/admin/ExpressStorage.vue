<template>
  <div class="storage-page">
    <div class="page-header">
      <h2>快件入库管理</h2>
      <el-button type="primary" @click="showAddModal = true">录入快件</el-button>
    </div>

    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="快件编号">
          <el-input v-model="searchForm.expressNo" placeholder="请输入快件编号" />
        </el-form-item>
        <el-form-item label="收件人">
          <el-input v-model="searchForm.recipientName" placeholder="请输入收件人姓名" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" style="width: 180px;">
            <el-option label="全部" value="" />
            <el-option label="待派送" value="PENDING" />
            <el-option label="派送中" value="DELIVERING" />
            <el-option label="已签收" value="DELIVERED" />
            <el-option label="滞留" value="STUCK" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="expressList" border>
        <el-table-column prop="expressNo" label="快件编号" />
        <el-table-column prop="recipientName" label="收件人" />
        <el-table-column prop="buildingName" label="目标楼栋" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <ExpressStatusTag :status="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="itemInfo" label="物品信息" />
        <el-table-column prop="storageTime" label="入库时间" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="handleView(scope.row)">详情</el-button>
            <el-button
              v-if="scope.row.status === ExpressStatus.PENDING"
              size="small"
              type="warning"
              @click="handleUpdateStatus(scope.row.id, ExpressStatus.STUCK)"
            >
              标记滞留
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        class="pagination"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog title="录入快件" v-model="showAddModal" width="500px">
      <el-form :model="addForm" :rules="addRules" ref="addFormRef" label-width="100px">
        <el-form-item label="快件编号" prop="expressNo">
          <el-input v-model="addForm.expressNo" placeholder="请输入快件编号" />
        </el-form-item>
        <el-form-item label="收件人学号" prop="recipientId">
          <el-input v-model="addForm.recipientId" type="number" placeholder="请输入收件人学号" />
        </el-form-item>
        <el-form-item label="收件楼栋" prop="buildingId">
          <DormitorySelector v-model="addForm.buildingId" placeholder="请选择收件楼栋" />
        </el-form-item>
        <el-form-item label="寄件人姓名" prop="senderName">
          <el-input v-model="addForm.senderName" placeholder="请输入寄件人姓名" />
        </el-form-item>
        <el-form-item label="寄件人电话" prop="senderPhone">
          <el-input v-model="addForm.senderPhone" placeholder="请输入寄件人电话" />
        </el-form-item>
        <el-form-item label="物品信息" prop="itemInfo">
          <el-input v-model="addForm.itemInfo" placeholder="请描述物品信息" />
        </el-form-item>
        <el-form-item label="物品重量(kg)" prop="weight">
          <el-input-number v-model="addForm.weight" :min="0.1" :step="0.1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" :loading="adding" @click="handleAdd">确认录入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useExpressStore } from '@/stores/express'
import { ExpressStatus, type ExpressInputRequest, type ExpressVO } from '@/types/express'
import ExpressStatusTag from '@/components/ExpressStatusTag.vue'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { message } from '@/utils/message'

const expressStore = useExpressStore()

const searchForm = reactive({
  expressNo: '',
  recipientName: '',
  status: '' as ExpressStatus | ''
})

const addForm = reactive<ExpressInputRequest>({
  expressNo: '',
  recipientId: 0,
  buildingId: 0,
  senderName: '',
  senderPhone: '',
  itemInfo: '',
  weight: 0.5
})

const addRules = {
  expressNo: [{ required: true, message: '请输入快件编号', trigger: 'blur' }],
  recipientId: [{ required: true, message: '请输入收件人学号', trigger: 'blur' }],
  buildingId: [{ required: true, message: '请选择收件楼栋', trigger: 'change' }],
  senderName: [{ required: true, message: '请输入寄件人姓名', trigger: 'blur' }],
  itemInfo: [{ required: true, message: '请描述物品信息', trigger: 'blur' }]
}

const showAddModal = ref(false)
const addFormRef = ref()
const adding = ref(false)

const expressList = ref<ExpressVO[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

async function loadExpressList(page: number = 1) {
  try {
    expressStore.setFilter(searchForm.status, null)
    const extraParams: Record<string, any> = {}
    if (searchForm.expressNo) extraParams.expressNo = searchForm.expressNo
    if (searchForm.recipientName) extraParams.recipientName = searchForm.recipientName
    if (searchForm.status) extraParams.status = searchForm.status
    const response = await expressStore.getExpressList(page, pageSize.value, extraParams)
     if (response.code === 200) {
      expressList.value = expressStore.expressList
      total.value = expressStore.total
      currentPage.value = expressStore.currentPage
    }
  } catch (error) {
    message.error('获取快件列表失败')
  }
}

function handleSearch() {
  loadExpressList(1)
}

function resetSearch() {
  searchForm.expressNo = ''
  searchForm.recipientName = ''
  searchForm.status = ''
  loadExpressList(1)
}

async function handleAdd() {
  if (!addFormRef.value) return
  await addFormRef.value.validate()
  adding.value = true
  try {
    const response = await expressStore.inputExpress(addForm)
    if (response.code === 200) {
      message.success('录入成功')
      showAddModal.value = false
      loadExpressList(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('录入失败')
  } finally {
    adding.value = false
  }
}

function handleView(row: any) {
  message.info(`查看快件详情: ${row.expressNo}`)
}

async function handleUpdateStatus(id: number, status: ExpressStatus) {
  try {
    const response = await expressStore.updateExpressStatus(id, status)
    if (response.code === 200) {
      message.success('状态更新成功')
      loadExpressList(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('操作失败')
  }
}

function handlePageChange(page: number) {
  loadExpressList(page)
}

onMounted(() => {
  loadExpressList()
})
</script>

<style scoped>
.storage-page {
  max-width: 1400px;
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

.search-card {
  margin-bottom: 20px;
}

.table-card {
  padding: 20px;
}

.pagination {
  margin-top: 16px;
  text-align: right;
}
</style>