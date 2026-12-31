<template>
  <section class="chunks" aria-label="分片进度">
    <div class="summary">
      <strong>分片进度　{{ uploadeds.length }} / {{ cells.length }}</strong>
      <span><i class="done"/>已完成 {{ uploadeds.length }}</span>
      <span><i class="live"/>传输中 {{ uploadings.length }}</span>
      <span v-if="uploadFails.length"><i class="fail"/>失败 {{ uploadFails.length }}</span>
      <span><i/>待上传 {{ unuploads.length }}</span>
    </div>
    <div class="cells" aria-hidden="true">
      <i v-for="item in cells" :key="item.chunkIndex" :class="item.stat"
         :title="'第 ' + (item.chunkIndex + 1) + ' 片'"/>
    </div>
  </section>
</template>

<script setup lang="ts">
import type {ChunkStat} from "@/views/upload/interfaces/chunk.ts";
import {CHUNKUNUPLOAD} from "@/views/upload/enums/chunkUploadStats.ts";
import {computed} from "vue";

const props = defineProps(['chunkStats', 'uploadeds', 'unuploads', 'uploadFails', 'uploadings'])

const statMapping: Record<string, string> = {
  '已上传': 'done',
  '上传失败': 'fail',
  '正在上传': 'live',
  '未上传': ''
}

const cells = computed<ChunkStat[]>(() => {
  const stats = props.chunkStats ?? []
  return stats.map((item: ChunkStat) => ({
    chunkIndex: item.chunkIndex,
    stat: statMapping[item.stat] ?? statMapping[CHUNKUNUPLOAD]
  }))
})

</script>

<style scoped lang="scss">
.chunks {
  background: #f7f9fa;
  border-top: 1px solid var(--line-soft);
  padding: 18px 28px 22px;
  font-size: 12px;
  color: var(--muted);
}
.summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-bottom: 14px;
  strong { margin-right: auto; color: var(--text); font-size: 13px; }
  span { display: flex; align-items: center; gap: 6px; }
  i { width: 11px; height: 10px; }
}
.cells {
  display: grid;
  grid-template-columns: repeat(40, minmax(0, 1fr));
  gap: 4px;
  max-height: 220px;
  overflow-y: auto;
}
i {
  height: 14px;
  background: #dde5eb;
  border-radius: 3px;
  &.done { background: #009986; }
  &.live { background: repeating-linear-gradient(45deg, #518ced 0 3px, #bad5ff 3px 6px); }
  &.fail { background: var(--bad); }
}
@media (max-width: 760px) {
  .chunks { padding: 16px; }
  .summary strong { width: 100%; }
  .cells { grid-template-columns: repeat(16, minmax(0, 1fr)); }
}
</style>
