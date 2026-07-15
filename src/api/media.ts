import {request} from "@/utils/request.ts";

export type MediaStatus = 'draft' | 'published' | 'offline'

export function getMediaListAPI(page: number, pageSize: number, keyword?: string, status?: MediaStatus, categoryId?: number) {
  return request({
    method: 'GET',
    url: '/media',
    params: {
      page,
      pageSize,
      keyword,
      status,
      categoryId
    }
  })
}

// 修改媒资：字段全部可选，传哪个改哪个（改 status 即上下架）
export interface UpdateMediaPayload {
  title?: string
  categoryId?: number
  tags?: string[]
  description?: string
  status?: MediaStatus
}

export function updateMediaAPI(id: number, payload: UpdateMediaPayload) {
  return request({
    method: 'PATCH',
    url: `/media/${id}`,
    data: payload
  })
}
