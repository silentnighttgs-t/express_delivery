import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ExpressVO, ExpressListVO, ExpressInputRequest, SendExpressRequest } from '@/types/express'
import { ExpressStatus } from '@/types/express'
import { request } from '@/utils/request'

export const useExpressStore = defineStore('express', () => {
  const expressList = ref<ExpressVO[]>([])
  const total = ref(0)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const filterStatus = ref<ExpressStatus | ''>('')
  const filterBuildingId = ref<number | null>(null)

  async function getExpressList(page: number = 1, size: number = 10,extraParams?: Record<string, any>) {
    currentPage.value = page
    pageSize.value = size
    const params: Record<string, any> = { page, size }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    if (filterBuildingId.value) {
      params.buildingId = filterBuildingId.value
    }
    if (extraParams) {
      Object.assign(params, extraParams)
    }
    const response = await request.get<ExpressListVO>('/express', params)
    if (response.code === 200) {
      expressList.value = response.data.list
      total.value = response.data.total
    }
    return response
  }

  async function getExpressById(id: number) {
    const response = await request.get<ExpressVO>(`/express/${id}`)
    return response
  }

  async function inputExpress(data: ExpressInputRequest) {
    const response = await request.post('/express', data)
    return response
  }

  async function sendExpress(data: SendExpressRequest) {
    const response = await request.post('/express/send', data)
    return response
  }

  async function updateExpressStatus(id: number, status: ExpressStatus) {
    const response = await request.put(`/express/${id}/status`, { status })
    return response
  }

  async function signExpress(id: number) {
    const response = await request.put(`/express/${id}/sign`)
    return response
  }

  function setFilter(status: ExpressStatus | '', buildingId: number | null) {
    filterStatus.value = status
    filterBuildingId.value = buildingId
  }

  function clearFilter() {
    filterStatus.value = ''
    filterBuildingId.value = null
  }

  return {
    expressList,
    total,
    currentPage,
    pageSize,
    filterStatus,
    filterBuildingId,
    getExpressList,
    getExpressById,
    inputExpress,
    sendExpress,
    updateExpressStatus,
    signExpress,
    setFilter,
    clearFilter
  }
})