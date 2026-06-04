export interface DormitoryBuilding {
  id: number
  buildingName: string
  status: number
  createdAt: string
  updatedAt: string
}

export interface BuildingVO {
  id: number
  buildingName: string
  status: number
  statusText: string
}

export interface BuildingStatsVO {
  buildingId: number
  buildingName: string
  totalCount: number
  pendingCount: number
  deliveringCount: number
  deliveredCount: number
}