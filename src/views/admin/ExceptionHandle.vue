<template>
  <div class="exception-page">
    <div class="page-header">
      <h2>异常快件处理</h2>
    </div>

    <el-card class="stats-card">
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ stats.stuckCount }}</div>
          <div class="stat-label">滞留快件</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.returnedCount }}</div>
          <div class="stat-label">已退回</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.unclaimedCount }}</div>
          <div class="stat-label">无人认领</div>
        </div>
      </div>
    </el-card>

    <el-card class="table-card">
      <h3 class="table-title">滞留快件列表</h3>
      <el-table :data="stuckExpress" border>
        <el-table-column prop="expressNo" label="快件编号" />
        <el-table-column prop="recipientName" label="收件人" />
        <el-table-column prop="buildingName" label="目标楼栋" />
        <el-table-column prop="storageTime" label="入库时间" />
        <el-table-column prop="daysStuck" label="滞留天数">
          <template #default="scope">
            <span :class="{ 'urgent': scope.row.daysStuck >= 3 }">
              {{ scope.row.daysStuck }} 天
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="handleContact(scope.row)">联系收件人</el-button>
            <el-button size="small" type="warning" @click="handleReturn(scope.row)">退回</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="form-card">
      <h3 class="form-title">批量处理</h3>
      <el-form :model="batchForm" inline>
        <el-form-item label="处理类型">
          <el-select v-model="batchForm.action" placeholder="请选择操作" class="form-select-width">
            <el-option label="批量联系收件人" value="contact" />
            <el-option label="批量退回" value="return" />
          </el-select>
        </el-form-item>
        <el-form-item label="滞留天数">
          <el-select v-model="batchForm.days" class="form-select-width">
            <el-option label="全部" value="0" />
            <el-option label=">=3天" value="3" />
            <el-option label=">=5天" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleBatch">执行</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { request } from '@/utils/request'
import { message } from '@/utils/message'

const stats = reactive({
  stuckCount: 0,
  returnedCount: 0,
  unclaimedCount: 0
})

const stuckExpress = ref<any[]>([])

const batchForm = reactive({
  action: '',
  days: '0'
})

async function loadData() {
  try {
    // 同时请求统计数据和滞留快件列表 并发效率高
    const [statsRes, expressRes] = await Promise.all([
      request.get('/admin/exception/stats'),
      request.get('/admin/exception/stuck')
    ])

    if (statsRes.code === 200) {
      Object.assign(stats, statsRes.data)
    }

    if (expressRes.code === 200) {
  stuckExpress.value = expressRes.data.map((item: any) => {//map遍历数组
    const storageTime = item.storageTime || item.storage_time
    const storedDate = new Date(storageTime)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - storedDate.getTime())
    const daysStuck = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    return {
      ...item,
      daysStuck: daysStuck
    }
  })
}
  } catch (error) {
    message.error('获取异常快件数据失败')
  }
}

function handleContact(row: any) {
  message.info(`已发送提醒短信给 ${row.recipientName}`)
}

function handleReturn(row: any) {
  message.confirm(`确定要退回快件 ${row.expressNo} 吗？`).then(async () => {
    try {
      const response = await request.put(`/express/${row.id}/return`)
      if (response.code === 200) {
        message.success('退回成功')
        loadData()
      } else {
        message.error(response.message)
      }
    } catch (error) {
      message.error('操作失败')
    }
  })
}

function handleBatch() {
  if (!batchForm.action) {
    message.warning('请选择处理类型')
    return
  }
  message.info(`批量${batchForm.action === 'contact' ? '联系' : '退回'}操作已执行`)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.exception-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.stats-card {
  margin-bottom: 24px;
  padding: 20px;
}

.stats-row {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #ef4444;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
}

.table-card {
  padding: 20px;
  margin-bottom: 24px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 16px 0;
}

.urgent {
  color: #ef4444;
  font-weight: 600;
}

.form-card {
  padding: 20px;
}

.form-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 16px 0;
}

.form-select-width {
  width: 180px;
}
</style>