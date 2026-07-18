<template>
  <div class="upload">
    <div class="upload__head">
      <StatusChip type="brand">并发 4</StatusChip>
    </div>

    <UploadDropzone @file="handleFile"/>

    <!-- 任务列表：5 种状态各一条静态示例（P5 由真实任务驱动） -->
    <div class="upload__tasks">
      <!-- ① 上传中（展开分片网格） -->
      <template v-if="fileStat === FILEUPLOADING">
        <div class="task">
          <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="M10 8l5 4-5 4z"/>
            </svg>
          </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · {{ totalChunks }} 片 · 上传中</small>
            </div>
            <div class="task__acts">
              <StatusChip type="info">上传中</StatusChip>
              <span class="task__pct mono">{{ uploadPercent }}%</span>
              <button @click="handlePause(fileHash)" class="iconbtn" type="button" title="暂停">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="5" width="4" height="14"/>
                  <rect x="14" y="5" width="4" height="14"/>
                </svg>
              </button>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar"><i :style="{ width: uploadPercent + '%' }"></i></div>
          <ChunkGrid :chunk-stats="chunkStats" :unuploads="unuploads" :upload-fails="uploadFails" :uploadeds="uploadeds"
                     :uploadings="uploadings"/>
        </div>
      </template>

      <!-- ② 计算 hash -->
      <template v-else-if="fileStat === FILECOMHASH">
        <div class="task">
          <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <path d="M14 2v6h6"/>
            </svg>
          </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · 计算文件 hash（Web Worker）…</small>
            </div>
            <div class="task__acts">
              <StatusChip type="brand">计算 hash</StatusChip>
              <span class="task__pct mono">—</span>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar indet"><i></i></div>
        </div>
      </template>

      <!-- ③ 秒传 -->
      <template v-else-if="fileStat === FILEINSTANTTRANSFER">
        <div class="task">
          <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2L3 14h7l-1 8 10-12h-7z"/>
            </svg>
          </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · hash 命中，秒传完成 · 0 上传</small>
            </div>
            <div class="task__acts">
              <StatusChip type="ok">秒传</StatusChip>
              <span class="task__pct mono">100%</span>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar ok"><i style="width: 100%"></i></div>
        </div>
      </template>

      <!-- ④ 已暂停 -->
      <template v-else-if="fileStat === FILEPAUSED">
        <div class="task">
          <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
          </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · 已暂停 · 已传 {{ uploadeds.length }}/{{ totalChunks }} 片</small>
            </div>
            <div class="task__acts">
              <StatusChip type="warn">已暂停</StatusChip>
              <span class="task__pct mono">{{ uploadPercent }}%</span>
              <button @click="uploadFile(chunkStats, fileHash, file.name, totalChunks)" class="iconbtn" type="button"
                      title="恢复">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar warn"><i :style="{ width: uploadPercent + '%' }"></i></div>
        </div>
      </template>

      <!-- ⑤ 失败 -->
      <template v-else-if="fileStat === FILEUPLOADFAIL">
        <div class="task">
          <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <path d="M14 2v6h6"/>
            </svg>
          </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · {{ uploadFails.length }} 片失败，可点击重试</small>
            </div>
            <div class="task__acts">
              <StatusChip type="bad">失败</StatusChip>
              <span class="task__pct mono">{{ uploadPercent }}%</span>
              <button @click="handleRetry" class="iconbtn" type="button" title="重试">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                  <path d="M3 3v5h5"/>
                </svg>
              </button>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar bad"><i :style="{ width: uploadPercent + '%' }"></i></div>
        </div>
      </template>

      <!-- ⑥ 上传完成 -->
      <template v-else-if="fileStat === FILEUPLOADED">
        <div class="task">
          <div class="task__top">
            <span class="task__ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </span>
            <div class="task__name">
              <b>{{ file.name }}</b>
              <small class="mono">{{ fileSize }} MB · {{ totalChunks }} 片 · 上传完成</small>
            </div>
            <div class="task__acts">
              <StatusChip type="ok">已完成</StatusChip>
              <span class="task__pct mono">100%</span>
              <button class="iconbtn" type="button" title="移除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="bar ok"><i style="width: 100%"></i></div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
import UploadDropzone from './components/UploadDropzone.vue'
import ChunkGrid from './components/ChunkGrid.vue'
import HashWorker from '@/views/upload/workers/hashWorker.ts?worker'
import {computed, ref} from "vue";
import type {ChunkStat} from "@/views/upload/interfaces/chunk.ts";
import {chunkAPI, mergeAPI, verifyAPI} from "@/api/upload.ts";
import {
  CHUNKSIZE,
  FILECOMHASH,
  FILEINSTANTTRANSFER, FILEPAUSED,
  FILEUPLOADED, FILEUPLOADFAIL,
  FILEUPLOADING
} from "@/views/upload/enums/uploadStats.ts";
import {createMediaAPI} from "@/api/media.ts";
import {
  CHUNKUNUPLOAD,
  CHUNKUPLOADED,
  CHUNKUPLOADFAIL,
  CHUNKUPLOADING,
  CONCURRENCY
} from "@/views/upload/enums/chunkUploadStats.ts";

let worker: Worker
const file = ref<File>(new File([], "", undefined))
const fileHash = ref<string>('')
const fileStat = ref<string>('')
const chunkStats = ref<ChunkStat[]>([])
const totalChunks = ref<number>(0)
const paused = ref<Map<string, boolean>>(new Map())

const uploadPercent = computed(() => {
  if (totalChunks.value === 0) return 0
  return Math.floor((uploadeds.value.length / totalChunks.value) * 100)
})

const uploadeds = computed(() => {
  return chunkStats.value.filter(c => c.stat === CHUNKUPLOADED)
})

const unuploads = computed(() => {
  return chunkStats.value.filter(c => c.stat === CHUNKUNUPLOAD)
})

const uploadFails = computed(() => {
  return chunkStats.value.filter(c => c.stat === CHUNKUPLOADFAIL)
})

const uploadings = computed(() => {
  return chunkStats.value.filter(c => c.stat === CHUNKUPLOADING)
})

const fileSize = computed(() => {
  return Number((Math.floor(file.value.size / 1024 / 1024)).toFixed(1))
})

const handleFile = (f: File) => {
  file.value = f
  fileStat.value = FILECOMHASH
  totalChunks.value = Math.ceil(f.size / CHUNKSIZE)
  chunkStats.value = Array.from({length: totalChunks.value}, (_, index) => ({
    chunkIndex: index,
    stat: CHUNKUNUPLOAD
  }))

  worker = new HashWorker()

  worker.onmessage = async function (e) {
    worker.terminate()
    if (!e.data) {
      fileStat.value = FILEUPLOADFAIL
      return
    }

    fileHash.value = e.data
    paused.value.set(fileHash.value, false)

    try {
      await verifyFile(fileHash.value, file.value)
    } catch (e) {
      console.error('verify失败：', e)
      fileStat.value = FILEUPLOADFAIL
    }
  }

  worker.postMessage(file.value)
}

const verifyFile = async (fileHash: string, f: File) => {
  const res = await verifyAPI(fileHash, f.name, totalChunks.value)
  if (res.data.uploaded === true) {
    try {
      await createMediaAPI(fileHash, f.name, res.data.url, f.size)
    } catch (e) {
      console.error('媒资新增失败：', e)
    }
    fileStat.value = FILEINSTANTTRANSFER
  } else {
    fileStat.value = FILEUPLOADING
    chunkStats.value.sort((a, b) => a.chunkIndex - b.chunkIndex)
    for (const x of res.data.uploadedChunks) {
      chunkStats.value[x].stat = CHUNKUPLOADED
    }
    await uploadFile(chunkStats.value, fileHash, f.name, totalChunks.value)
  }
}

const uploadFile = async (chunkStats: ChunkStat[], fileHash: string, fileName: string, totalChunks: number) => {
  try {
    paused.value.set(fileHash, false)
    fileStat.value = FILEUPLOADING
    const flag = await uploadAll(chunkStats, fileHash, fileName, totalChunks)
    if (flag) fileStat.value = FILEUPLOADED
    else fileStat.value = FILEUPLOADFAIL
  } catch (e) {
    console.error('文件并发上传失败：', e)
    fileStat.value = FILEUPLOADFAIL
  }
}

// chunk并发请求
const uploadAll = async (chunkStats: ChunkStat[], fileHash: string, fileName: string, totalChunks: number): Promise<boolean> => {
  const pickNext = () => chunkStats.find(c => c.stat === CHUNKUNUPLOAD)

  const worker = async () => {
    while (true) {
      if (paused.value.get(fileHash)) return
      const chunk = pickNext()
      if (!chunk) return

      chunk.stat = CHUNKUPLOADING
      try {
        const blob = file.value.slice(chunk.chunkIndex * CHUNKSIZE, (chunk.chunkIndex + 1) * CHUNKSIZE)
        await chunkAPI(fileHash, chunk.chunkIndex, blob)
        chunk.stat = CHUNKUPLOADED
      } catch (e) {
        console.error('chunk' + chunk.chunkIndex + '：上传失败————' + e)
        chunk.stat = CHUNKUPLOADFAIL
      }
    }
  }

  await Promise.all(Array.from({length: CONCURRENCY}, worker))

  if (chunkStats.every(c => c.stat === CHUNKUPLOADED)) {
    const res = await mergeAPI(fileHash, fileName, totalChunks)
    await createMediaAPI(fileHash, fileName, res.data.url, file.value.size)
    return true
  } else {
    return false
  }
}

const handlePause = (fileHash: string) => {
  paused.value.set(fileHash, true)
  fileStat.value = FILEPAUSED
}

const handleRetry = async () => {
  // 把失败的分片重置成"未上传"，worker pool 会重新拾取它们
  chunkStats.value.forEach(c => {
    if (c.stat === CHUNKUPLOADFAIL) c.stat = CHUNKUNUPLOAD
  })
  await uploadFile(chunkStats.value, fileHash.value, file.value.name, totalChunks.value)
}
</script>

<style lang="scss" scoped src="./style.scss"></style>
