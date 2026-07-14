<template>
  <div class="upload">
    <div class="upload__head">
      <StatusChip type="brand">并发 4</StatusChip>
    </div>

    <UploadDropzone />

    <!-- 任务列表：5 种状态各一条静态示例（P5 由真实任务驱动） -->
    <div class="upload__tasks">
      <!-- ① 上传中（展开分片网格） -->
      <div class="task">
        <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M10 8l5 4-5 4z" />
            </svg>
          </span>
          <div class="task__name">
            <b>产品发布会实录 041.mp4</b>
            <small class="mono">1.87 GB · 254 片 · 上传中</small>
          </div>
          <div class="task__acts">
            <StatusChip type="info">上传中</StatusChip>
            <span class="task__pct mono">62%</span>
            <button class="iconbtn" type="button" title="暂停">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" />
                <rect x="14" y="5" width="4" height="14" />
              </svg>
            </button>
            <button class="iconbtn" type="button" title="移除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="bar"><i style="width: 62%"></i></div>
        <ChunkGrid />
      </div>

      <!-- ② 计算 hash -->
      <div class="task">
        <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </span>
          <div class="task__name">
            <b>培训课程录像 088.mp4</b>
            <small class="mono">842 MB · 计算文件 hash（Web Worker）…</small>
          </div>
          <div class="task__acts">
            <StatusChip type="brand">计算 hash</StatusChip>
            <span class="task__pct mono">—</span>
            <button class="iconbtn" type="button" title="移除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="bar indet"><i></i></div>
      </div>

      <!-- ③ 秒传 -->
      <div class="task">
        <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2L3 14h7l-1 8 10-12h-7z" />
            </svg>
          </span>
          <div class="task__name">
            <b>品牌 VI 素材 021.png</b>
            <small class="mono">9.72 MB · hash 命中，秒传完成 · 0 上传</small>
          </div>
          <div class="task__acts">
            <StatusChip type="ok">秒传</StatusChip>
            <span class="task__pct mono">100%</span>
            <button class="iconbtn" type="button" title="移除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="bar ok"><i style="width: 100%"></i></div>
      </div>

      <!-- ④ 已暂停 -->
      <div class="task">
        <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </span>
          <div class="task__name">
            <b>有声书章节 020.mp3</b>
            <small class="mono">18.4 MB · 已暂停 · 已传 24/38 片</small>
          </div>
          <div class="task__acts">
            <StatusChip type="warn">已暂停</StatusChip>
            <span class="task__pct mono">63%</span>
            <button class="iconbtn" type="button" title="恢复">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            <button class="iconbtn" type="button" title="移除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="bar warn"><i style="width: 63%"></i></div>
      </div>

      <!-- ⑤ 失败 -->
      <div class="task">
        <div class="task__top">
          <span class="task__ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </span>
          <div class="task__name">
            <b>需求规格说明 103.pdf</b>
            <small class="mono">4.02 MB · 3 片失败，已达重试上限</small>
          </div>
          <div class="task__acts">
            <StatusChip type="bad">失败</StatusChip>
            <span class="task__pct mono">88%</span>
            <button class="iconbtn" type="button" title="重试">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
            <button class="iconbtn" type="button" title="移除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="bar bad"><i style="width: 88%"></i></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
import UploadDropzone from './components/UploadDropzone.vue'
import ChunkGrid from './components/ChunkGrid.vue'
</script>

<style lang="scss" scoped src="./style.scss"></style>
