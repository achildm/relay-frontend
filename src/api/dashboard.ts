import {request} from "@/utils/request.ts";
import type {ApiResult} from "@/interface/api.ts";
import type {OverviewInfo} from "@/views/dashboard/index.vue";

// 获取当前登录用户数据看板信息
export const getOverviewAPI = () => {
  return request<ApiResult<OverviewInfo>>({
    method: 'GET',
    url: '/dashboard/overview'
  })
}
