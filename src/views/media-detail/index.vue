<template>
  <div class="detail">
    <div class="detail__actions">
      <button class="btn btn--ghost btn--sm" type="button">上架</button>
      <!-- TODO(P2 自行实现)：按钮级权限 v-permission -->
      <button class="btn btn--primary btn--sm" type="button">编辑</button>
    </div>

    <div class="detail__grid">
      <div>
        <!-- 预览区：P3 按 mime 类型渲染 <video>/<img>/文件图标 -->
        <div class="detail__preview">
          <div class="play">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span class="meta mono">1920×1080 · 04:12</span>
        </div>

        <dl class="descs">
          <dt>标题</dt>
          <dd>企业宣传片 012</dd>
          <dt>分类</dt>
          <dd><span class="tag">视频</span></dd>
          <dt>状态</dt>
          <dd><StatusChip type="ok">已上架</StatusChip></dd>
          <dt>标签</dt>
          <dd><span class="tag">4K</span> <span class="tag">市场部</span></dd>
          <dt>大小</dt>
          <dd class="mono">1.24 GB</dd>
          <dt>文件指纹</dt>
          <dd class="mono">a1f3c09e7b21d4…8e</dd>
          <dt>访问地址</dt>
          <dd class="mono">/static/files/a1f3…8e.mp4</dd>
          <dt>上传者</dt>
          <dd>admin · 超级管理员</dd>
        </dl>
      </div>

      <UploadTimeline />
    </div>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
import UploadTimeline from './components/UploadTimeline.vue'
</script>

<style lang="scss" scoped src="./style.scss"></style>
