<script setup lang="ts">
import {ref} from 'vue'

const props = defineProps({
  isEmpty: {
    type: Boolean,
    default: true
  }
})

const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const emit = defineEmits<{
  files: [files: File[]]
}>()

const pickFiles = (originFiles: FileList | null | undefined) => {
  if (!originFiles?.length) return
  const files = Array.from(originFiles)
  emit('files', files)
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  pickFiles(event.dataTransfer?.files)
}

const handleFileChange = (event: Event) => {
  pickFiles((event.target as HTMLInputElement).files)
}

const triggerFileInput = () => {
  if (fileInputRef.value) fileInputRef.value.value = ''
  fileInputRef.value?.click()
}

const onDragLeave = (event: DragEvent) => {
  const zone = event.currentTarget as HTMLElement
  if (!zone.contains(event.relatedTarget as Node)) isDragging.value = false
}
</script>

<template>
  <div
      class="dropzone"
      @click="triggerFileInput"
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="onDragLeave"
      :class="{ 'dropzone--empty': props.isEmpty, 'dropzone--dragging': isDragging }"
  >
    <div class="dropzone__ic">
      <img src="@/assets/upload/folder.svg" alt="">
    </div>
    <div class="upload__main">
      <div class="mono__main">
        <h5>{{ isDragging ? '松开文件开始上传' : '拖拽文件到此处上传' }}</h5>
        <p class="mono">支持多文件上传，暂停后可继续传输</p>
      </div>
      <button class="choice__file">
        <span aria-hidden="true">＋</span> 选择文件
      </button>
    </div>
    <input
        ref="fileInputRef"
        type="file"
        multiple
        hidden
        @change="handleFileChange"
        @click.stop
    />
  </div>
</template>

<style lang="scss" scoped>
.dropzone {
  display: flex;
  align-items: center;
  gap: 22px;
  min-height: 116px;
  margin-bottom: 24px;
  padding: 24px 32px;
  border: 1.5px dashed #80c8ba;
  border-radius: 12px;
  background: #f1fbf9;
  cursor: pointer;

  .upload__main {
    display: flex;
    flex: 1;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  &__ic img {
    display: block;
    width: 84px;
    height: 66px;
    pointer-events: none;
  }

  &--empty {
    min-height: 410px;
    flex-direction: column;
    justify-content: center;
    text-align: center;

    .upload__main {
      flex: none;
      flex-direction: column;
    }

    .dropzone__ic img {
      width: 128px;
      height: 108px;
    }
  }

  &:hover, &:focus-within, &--dragging {
    border-color: #00796e;
  }

  &--dragging {
    background: #d3f5eb;
  }

  h5 {
    margin: 0 0 5px;
    font-size: 16px;
  }

  p {
    margin: 0;
    font-family: inherit;
    color: var(--muted);
    font-size: 12px;
  }

  .choice__file {
    min-height: 42px;
    padding: 0 19px;
    border: 0;
    border-radius: 7px;
    background: #00796e;
    color: white;
    font: inherit;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: #005e58;
    }

    &:focus-visible {
      outline: 3px solid #3886ce;
      outline-offset: 3px;
    }
  }
}

@media (max-width: 660px) {
  .dropzone { padding: 20px 12px; flex-direction: column; text-align: center; gap: 10px; }
  .dropzone .upload__main { flex-direction: column; }
}
</style>
