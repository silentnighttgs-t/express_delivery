import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DormitoryBuilding, BuildingVO, BuildingStatsVO } from '@/types/building'
import { request } from '@/utils/request'

export const useBuildingStore = defineStore('building', () => {
  const buildings = ref<DormitoryBuilding[]>([])
  const buildingStats = ref<BuildingStatsVO[]>([])

  async function getBuildings() {
    const response = await request.get<DormitoryBuilding[]>('/building')
    if (response.code === 200) {
      //在 <script> 脚本内部 读写必须加 .value
      buildings.value = response.data
    }
    return response
  }

  async function getBuildingById(id: number) {
    const response = await request.get<BuildingVO>(`/building/${id}`)
    return response
  }

  async function addBuilding(data: { buildingName: string }) {
    const response = await request.post('/building', data)
    return response
  }

  async function updateBuilding(id: number, data: { buildingName?: string; status?: number }) {
    const response = await request.put(`/building/${id}`, data)
    return response
  }

  async function deleteBuilding(id: number) {
    const response = await request.delete(`/building/${id}`)
    return response
  }

  async function getBuildingStats() {
    const response = await request.get<BuildingStatsVO[]>('/building/stats')
    if (response.code === 200) {
      buildingStats.value = response.data
    }
    return response
  }

  function getBuildingName(id: number): string {
    const building = buildings.value.find(b => b.id === id)
    return building?.buildingName || ''
  }

  return {
    buildings,
    buildingStats,
    getBuildings,
    getBuildingById,
    addBuilding,
    updateBuilding,
    deleteBuilding,
    getBuildingStats,
    getBuildingName
  }
})