export interface DeliveryRecord {//配送记录实体
  id: number
  expressId: number
  staffId: number
  acceptTime: string
  deliveryTime: string
  signStatus: number
  signTime: string
  remark: string
  createdAt: string
  updatedAt: string
}

export interface DeliveryRecordVO {//配送记录视图对象
  id: number
  expressId: number
  expressNo: string
  staffId: number
  staffName: string
  recipientName: string
  buildingName: string
  acceptTime: string
  deliveryTime: string
  signStatus: number
  signStatusText: string
  signTime: string
}

export interface DeliveryAcceptRequest {//配送员接单请求
  expressId: number
  staffId: number
}

export interface DeliveryUpdateRequest {//配送记录更新请求
  id: number
  status: 'DELIVERING' | 'DELIVERED'
  signTime?: string
}

export interface DeliveryStatsVO {//配送统计视图对象
  todayTotal: number
  todayCompleted: number
  todayPending: number
  completionRate: number
  weeklyData: WeeklyDeliveryData[]
}

export interface WeeklyDeliveryData {//每周配送数据
  day: string
  count: number
}