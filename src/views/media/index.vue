<template>
  <div class="media">
    <MediaSearchBar />

    <div class="media__table">
      <table>
        <thead>
          <tr>
            <th>标题</th>
            <th>分类</th>
            <th>状态</th>
            <th>大小</th>
            <th>时长</th>
            <th>上传者</th>
            <th>上传时间</th>
            <th class="ta-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in mediaList" :key="item.id">
            <td>
              <div class="cell-title">
                <span class="thumb">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M10 8l5 4-5 4z" />
                  </svg>
                </span>
                <div>
                  <b>{{ item.title }}</b>
<!--                  <small>a1f3…9e</small>-->
                </div>
              </div>
            </td>
            <td><span class="tag">视频</span></td>
            <td><StatusChip type="ok">已上架</StatusChip></td>
            <td class="mono">{{ computed(() => Number(item.fileSize / 1014 / 1024).toFixed(1)) }} MB</td>
            <td class="mono">04:12</td>
            <td>admin</td>
            <td class="mono">07-11</td>
            <td>
              <div class="rowacts">
                <RouterLink to="/media/12" class="act" title="查看">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </RouterLink>
                <button class="act" type="button" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                <!-- TODO(P2 自行实现)：v-permission="'media:delete'"，editor/viewer 不渲染 -->
                <button class="act act--danger" type="button" title="删除">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path
                      d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"
                    />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <el-pagination
          class="pager"
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="onCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
import MediaSearchBar from './components/MediaSearchBar.vue'
import {computed, onMounted, ref} from "vue";
import {getMediaListAPI} from "@/api/media.ts";
import {ElMessage} from "element-plus";

export interface MediaInfo {
  id: number,
  title: string,
  status: string,
  tags: string[],
  fileSize: number,
  duration: number,
  fileName: string,
  fileUrl: string,
  coverUrl: string | null,
  mimeType: string,
  category: {
    id: number,
    name: string,
    slug: string
  },
  uploader: {
    id: number,
    nickname: string,
    username: string
  },
  createdAt: string
}

const mediaList = ref<MediaInfo[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

onMounted(async () => {
  loadData(1 , 10)
})

const loadData = async (page = 1, pageSize = 10) => {
  try {
    const res = await getMediaListAPI(page, pageSize)
    mediaList.value = res.data.list
    total.value = res.data.total
  } catch (e) {
    console.error('媒资资源加载失败', e)
    ElMessage.error('媒资资源加载失败')
  }
}

const onCurrentChange = () => {
  loadData(page.value, pageSize.value)
}

</script>

<style lang="scss" scoped src="./style.scss"></style>
