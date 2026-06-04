<template>
  <div class="task-list-page">
    <div class="page-header">
      <h2>待派送任务</h2>
      <DormitorySelector v-model="filterBuildingId" placeholder="按楼栋筛选" :clearable="true" />
    </div>

    <div v-if="loading" class="loading-container">
      <el-spinner size="large" />
    </div>

    <div v-else-if="pendingExpress.length === 0" class="empty-container">
      <el-icon class="empty-icon"><Document /></el-icon>
      <p>暂无待派送任务</p>
    </div>

    <div v-else class="task-list">
      <div class="task-group" v-for="group in groupedTasks" :key="group.buildingId">
        <div class="group-header">
          <el-icon><Building2 /></el-icon>
          <span>{{ group.buildingName }}</span>
          <span class="task-count">{{ group.tasks.length }} 件</span>
          <el-button
            type="primary"
            size="small"
            @click="handleAcceptAll(group.buildingId)"
          >
            全部领取
          </el-button>
        </div>
        <div class="task-items">
          <ExpressCard
            v-for="express in group.tasks"
            :key="express.id"
            :express="express"
          >
            <template #footer>
              <el-button
                type="primary"
                size="small"
                @click="handleAccept(express.id)"
              >
                领取
              </el-button>
            </template>
          </ExpressCard>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useExpressStore } from '@/stores/express'
import { useBuildingStore } from '@/stores/building'
import { useUserStore } from '@/stores/user'
import { ExpressStatus, type ExpressVO } from '@/types/express'
import ExpressCard from '@/components/ExpressCard.vue'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { Document} from '@element-plus/icons-vue'
import { message } from '@/utils/message'
import { request } from '@/utils/request'

const expressStore = useExpressStore()
const buildingStore = useBuildingStore()
const userStore = useUserStore()

const loading = ref(true)
const filterBuildingId = ref<number | null>(null)
const pendingExpress = ref<ExpressVO[]>([])

const groupedTasks = computed(() => {
  const groups: Record<number, { buildingId: number; buildingName: string; tasks: any[] }> = {}
  
  pendingExpress.value.forEach((express: any) => {
    const buildingId = express.buildingId
    if (!groups[buildingId]) {
      groups[buildingId] = {
        buildingId,
        buildingName: express.buildingName || buildingStore.getBuildingName(buildingId),
        tasks: []
      }
    }
    groups[buildingId].tasks.push(express)
  })
  
  return Object.values(groups).sort((a, b) => a.buildingName.localeCompare(b.buildingName))
})

async function loadPendingTasks() {
  loading.value = true
  try {
    //筛选待派送任务
    await expressStore.setFilter(ExpressStatus.PENDING, filterBuildingId.value)
    const response = await expressStore.getExpressList(1, 100)
    if (response.code === 200) {
      pendingExpress.value = expressStore.expressList
    }
  } catch (error) {
    message.error('获取待派送任务失败')
  } finally {
    loading.value = false
  }
}

async function handleAccept(expressId: number) {
  try {
    const response = await request.post('/delivery/accept', {
      expressId,
      staffId: userStore.user?.id
    })
    if (response.code === 200) {
      message.success('领取成功')
      loadPendingTasks()
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('领取失败')
  }
}

async function handleAcceptAll(buildingId: number) {
  try {
    const response = await request.post('/delivery/accept/all', {
      buildingId,
      staffId: userStore.user?.id
    })
    if (response.code === 200) {
      message.success('批量领取成功')
      loadPendingTasks()
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('批量领取失败')
  }
}

watch(filterBuildingId, () => {
  loadPendingTasks()
})

onMounted(() => {
  loadPendingTasks()
})
</script>

<style scoped>
.task-list-page {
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

.loading-container {
  display: flex;
  justify-content: center;
  padding: 60px;
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px;
  color: #9ca3af;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.task-group {
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background-color: #f9fafb;
  border-bottom: 1px solid #f3f4f6;
}

.group-header span {
  font-weight: 600;
  color: #1f2937;
}

.task-count {
  margin-left: auto;
  padding: 4px 12px;
  background-color: #dbeafe;
  color: #2563eb;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.task-items {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 16px;
}
</style>