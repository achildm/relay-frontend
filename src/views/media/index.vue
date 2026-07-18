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
            <td><span class="tag">{{ item.category?.name ?? '—' }}</span></td>
            <td>
              <StatusChip :type="statusMeta[item.status]?.type ?? 'brand'">
                {{ statusMeta[item.status]?.label ?? item.status }}
              </StatusChip>
            </td>
            <td class="mono">{{ computed(() => Number(item.fileSize / 1014 / 1024).toFixed(1)) }} MB</td>
            <td class="mono">04:12</td>
            <td>admin</td>
            <td class="mono">07-11</td>
            <td>
              <div class="rowacts">
                <RouterLink v-permission="'media:read'" to="/media/12" class="act" title="查看">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </RouterLink>
                <button v-permission="'media:edit'" class="act" type="button" title="编辑" @click="openEdit(item)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                <!-- TODO(P2 自行实现)：v-permission="'media:delete'"，editor/viewer 不渲染 -->
                <button class="act act--danger" type="button" title="删除" @click="onDelete(item)">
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

    <!-- 编辑媒资弹窗 -->
    <el-dialog v-model="editVisible" title="编辑媒资" width="480px">
      <el-form :model="editForm" label-width="72px">
        <el-form-item label="标题">
          <el-input v-model="editForm.title" maxlength="200" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="editForm.categoryId" placeholder="选择分类" style="width: 100%">
            <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.status" style="width: 100%">
            <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="editForm.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="输入后回车添加"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="editSaving" @click="onSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
import MediaSearchBar from './components/MediaSearchBar.vue'
import {computed, onMounted, reactive, ref} from "vue";
import {getMediaListAPI, updateMediaAPI, deleteMediaAPI, type MediaStatus} from "@/api/media.ts";
import {ElMessage, ElMessageBox} from "element-plus";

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

// 状态展示映射：StatusChip 颜色 + 中文标签（改完状态后列表据此刷新显示）
const statusMeta: Record<string, { type: 'ok' | 'info' | 'warn'; label: string }> = {
  published: { type: 'ok', label: '已上架' },
  draft: { type: 'info', label: '草稿' },
  offline: { type: 'warn', label: '已下架' },
}

// ---- 编辑媒资 ----
// 分类固定 4 类（与后端 seed 一致）；有分类接口后可改为动态拉取
const categoryOptions = [
  { id: 1, name: '视频' },
  { id: 2, name: '音频' },
  { id: 3, name: '图片' },
  { id: 4, name: '文档' },
]
const statusOptions = [
  { value: 'draft', label: '草稿' },
  { value: 'published', label: '已上架' },
  { value: 'offline', label: '已下架' },
]

const editVisible = ref(false)
const editSaving = ref(false)
const editForm = reactive<{
  id: number
  title: string
  categoryId?: number
  status: MediaStatus
  tags: string[]
}>({
  id: 0,
  title: '',
  categoryId: undefined,
  status: 'draft',
  tags: [],
})

// 打开弹窗并回填当前行数据
const openEdit = (item: MediaInfo) => {
  editForm.id = item.id
  editForm.title = item.title
  editForm.categoryId = item.category?.id
  editForm.status = item.status as MediaStatus
  editForm.tags = [...(item.tags ?? [])]
  editVisible.value = true
}

const onSave = async () => {
  if (!editForm.title.trim()) {
    ElMessage.warning('标题不能为空')
    return
  }
  editSaving.value = true
  try {
    await updateMediaAPI(editForm.id, {
      title: editForm.title.trim(),
      categoryId: editForm.categoryId,
      status: editForm.status,
      tags: editForm.tags,
    })
    ElMessage.success('修改成功')
    editVisible.value = false
    await loadData(page.value, pageSize.value)
  } catch (e) {
    console.error('媒资修改失败', e)
    ElMessage.error('媒资修改失败')
  } finally {
    editSaving.value = false
  }
}

// ---- 删除媒资 ----
const onDelete = async (item: MediaInfo) => {
  // 二次确认；用户点取消会 reject，catch 里直接 return 不往下走
  try {
    await ElMessageBox.confirm(
      `确定删除「${item.title}」吗？删除后不可恢复。`,
      '删除确认',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    )
  } catch {
    return
  }

  try {
    await deleteMediaAPI(item.id)
    ElMessage.success('删除成功')
    // 若删的是当前页最后一条，回退一页，避免停在空页
    if (mediaList.value.length === 1 && page.value > 1) {
      page.value--
    }
    await loadData(page.value, pageSize.value)
  } catch (e) {
    console.error('媒资删除失败', e)
    ElMessage.error('媒资删除失败')
  }
}

</script>

<style lang="scss" scoped src="./style.scss"></style>
