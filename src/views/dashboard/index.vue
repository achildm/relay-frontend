<template>
  <div class="dashboard">
    <h1 class="page-title">数据看板</h1>
    <!-- 统计卡（数据为静态占位，P4 接 mock /dashboard 接口） -->
    <div class="dashboard__stats">
      <StatCard label="总媒资" :value=overviewInfo.stats.totalMedia>
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="M10 8l5 4-5 4z"/>
          </svg>
        </template>
        <template #desc>较上周 <span class="up">{{ overviewInfo.stats.totalMediaDelta }}</span></template>
      </StatCard>

      <StatCard label="总存储" :value="storageUsedCom" unit="GB">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <ellipse cx="12" cy="5" rx="9" ry="3"/>
            <path d="M3 5v14a9 3 0 0 0 18 0V5"/>
          </svg>
        </template>
        <template #desc>配额 {{ storageQuotaCom }} GB · {{ storagePercent }}%</template>
      </StatCard>

      <StatCard label="发布中" :value="overviewInfo.stats.published">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
        </template>
        <template #desc>下架 {{ overviewInfo.stats.offline }}</template>
      </StatCard>

      <StatCard label="本周上传" :value="overviewInfo.stats.weekUploads">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 15V3M8 7l4-4 4 4"/>
            <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
          </svg>
        </template>
      </StatCard>
    </div>

    <div class="dashboard__charts">
      <ChartCard title="上传量趋势" :hint="weeks.length ? '近 ' + weeks.length + ' 周' : ''" class="span-wide">
        <v-chart :option="trendOption" autoresize style="height: 220px"/>
      </ChartCard>

      <ChartCard title="分类分布" :hint="overviewInfo.stats.totalMedia + ' 项'">
        <v-chart :option="categoryOption" autoresize style="height: 220px"/>
      </ChartCard>

      <ChartCard title="媒资状态统计" hint="按状态">
        <div class="bars">
          <div v-for="item in statusBars" :key="item.label" class="bars__item">
            <span class="mono">{{ item.value }}</span>
            <div class="bars__col" :style="{height: `${item.height}px`, background: item.color}" />
            <span class="bars__name">{{ item.label }}</span>
          </div>
        </div>
      </ChartCard>

      <ChartCard title="存储占用" :hint="storageUsedCom + ' / ' + storageQuotaCom + ' GB'">
        <div class="gauge">
          <svg viewBox="0 0 180 110" width="100%" height="120">
            <path
                d="M20 100 A 70 70 0 0 1 160 100"
                fill="none"
                stroke="var(--line)"
                stroke-width="14"
                stroke-linecap="round"
            />
            <path
                d="M20 100 A 70 70 0 0 1 160 100"
                fill="none"
                stroke="var(--brand)"
                stroke-width="14"
                stroke-linecap="round"
                :stroke-dasharray="Math.min(storagePercent, 100) * 2.2 + ' 220'"
                v-if="storagePercent > 0"
            />
            <text x="90" y="86" text-anchor="middle" class="gauge__num">{{ storagePercent }}%</text>
            <text x="90" y="104" text-anchor="middle" class="gauge__label">已用空间</text>
          </svg>
        </div>
      </ChartCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { LineChart, PieChart } from "echarts/charts";
import { GridComponent, TooltipComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import StatCard from './components/StatCard.vue'
import ChartCard from './components/ChartCard.vue'
import {computed, onMounted, ref} from 'vue'
import {getOverviewAPI} from "@/api/dashboard.ts";
import {ElMessage} from "element-plus";
import type {EChartsOption} from "echarts";

use([LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

export interface OverviewInfo {
  stats: {
    totalMedia: number,
    totalMediaDelta: number,
    storageUsed: number,
    storageQuota: number,
    weekUploads: number,
    published: number,
    offline: number
  },
  uploadTrend:
      {
        week: string,
        count: number
      }[],
  categoryDist:
      {
        slug: string,
        name: string,
        count: number
      }[]
}

const overviewInfo = ref<OverviewInfo>({
  stats: {
    totalMedia: 0,
    totalMediaDelta: 0,
    storageUsed: 0,
    storageQuota: 0,
    weekUploads: 0,
    published: 0,
    offline: 0
  },
  uploadTrend: [],
  categoryDist: []
})

const GB = 1024 ** 3

const storageUsedCom = computed<number>(() => {
  return Number((overviewInfo.value.stats.storageUsed / GB).toFixed(1))
})

const storageQuotaCom = computed(() => {
  return (overviewInfo.value.stats.storageQuota / GB).toFixed(1)
})

const storagePercent = computed(() => {
  const { storageUsed, storageQuota } = overviewInfo.value.stats
  return storageQuota === 0 ? 0 : Math.round((storageUsed / storageQuota) * 100)
})

const weeks = ref<string[]>([])
const counts = ref<number[]>([])

onMounted(async () => {
  try {
    const res = await getOverviewAPI()
    overviewInfo.value = res.data
    weeks.value = overviewInfo.value.uploadTrend.map(item => item.week)
    counts.value = overviewInfo.value.uploadTrend.map(item => item.count)
  } catch (e) {
    ElMessage.error('资源加载失败，请检查网络问题或者联系管理员')
    console.error('资源加载出错：', e)
  }
})

const statusBars = computed(() => {
  const {published, offline} = overviewInfo.value.stats
  const max = Math.max(published, offline, 1)

  return [
    {label: '已上架', value: published, color: 'var(--brand)', height: Math.max(Math.round((published / max) * 100), 4)},
    {label: '已下架', value: offline, color: '#9aadc1', height: Math.max(Math.round((offline / max) * 100), 4)},
  ]
})

const trendOption = computed<EChartsOption>(() => ({
  grid: {
    top: 16,
    right: 16,
    bottom: 24,
    left: 40,
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: weeks.value
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      data: counts.value,
      type: 'line',
      itemStyle: { color: '#00796e' },
      lineStyle: { width: 3 },
      areaStyle: { color: '#d6f4ef' },
      smooth: true
    }
  ]
}))

const categoryOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item' },
  color: ['#00796e', '#5b8fd7', '#64c4af', '#edb865', '#9899cc'],
  legend: { type: 'scroll', bottom: 0, left: 'center', icon: 'circle' },
  series: [
    {
      name: '分类分布',
      type: 'pie',
      center: ['50%', '43%'],
      radius: ['49%', '72%'],
      avoidLabelOverlap: false,
      label: { show: false, position: 'center' },
      emphasis: {
        label: { show: true, fontSize: 20, fontWeight: 'bold' }
      },
      labelLine: { show: false },
      data: overviewInfo.value.categoryDist.map(item => ({
        value: item.count,
        name: item.name
      }))
    }
  ]
}))
</script>

<style lang="scss" scoped src="./style.scss"></style>
