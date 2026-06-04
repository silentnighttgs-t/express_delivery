export enum ExpressStatus {
  PENDING = 'PENDING',
  DELIVERING = 'DELIVERING',
  DELIVERED = 'DELIVERED',
  RETURNED = 'RETURNED',
  STUCK = 'STUCK'
}

export interface CampusExpress {//快递实体
  id: number
  expressNo: string
  recipientId: number
  buildingId: number
  status: ExpressStatus
  senderName: string
  senderPhone: string
  itemInfo: string
  weight: number
  storageTime: string
  deliveryTime: string
  signTime: string
  remark: string
  createdAt: string
  updatedAt: string
}

export interface ExpressVO {//快递视图对象
  id: number
  expressNo: string
  recipientId: number
  recipientName: string
  buildingId: number
  buildingName: string
  status: ExpressStatus
  statusText: string
  senderName: string
  senderPhone: string
  itemInfo: string
  weight: number
  storageTime: string
  deliveryTime: string
  signTime: string
  remark: string
  staffId: number | null
  staffName: string | null
}

export interface ExpressInputRequest {//驿站入库请求
  expressNo: string
  recipientId: number
  buildingId: number
  senderName: string
  senderPhone: string
  itemInfo: string
  weight: number
  remark?: string
}

export interface SendExpressRequest {//学生寄件请求
  recipientName: string
  recipientPhone: string
  buildingId: number
  itemInfo: string
  weight: number
  remark?: string
}

export interface ExpressListRequest {//快递列表查询参数
  status?: ExpressStatus
  buildingId?: number
  page: number
  size: number
}

export interface ExpressListVO {//快递列表返回
  list: ExpressVO[]
  total: number
  page: number
  size: number
}