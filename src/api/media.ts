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
