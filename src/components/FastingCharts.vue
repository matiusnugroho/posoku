<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import * as d3 from 'd3'
import { format, subDays, startOfDay, endOfDay, isWithinInterval, parseISO } from 'date-fns'
import { BarChart3, TrendingUp, Calendar, Zap } from 'lucide-vue-next'

const store = useFastingStore()
const chartRef = ref<HTMLElement | null>(null)

const stats = computed(() => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)
    
    const sessions = store.history.filter(session => {
      const sessionDate = parseISO(session.startTime)
      return isWithinInterval(sessionDate, { start: dayStart, end: dayEnd })
    })
    
    const totalHours = sessions.reduce((acc, s) => {
      if (!s.endTime) return acc
      const duration = (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / 3600000
      return acc + duration
    }, 0)
    
    return {
      date: format(date, 'EEE'),
      fullDate: format(date, 'MMM dd'),
      hours: totalHours
    }
  })
  return last7Days
})

const drawChart = () => {
  if (!chartRef.value) return
  
  const container = d3.select(chartRef.value)
  container.selectAll('*').remove()
  
  const width = chartRef.value.clientWidth
  const height = 240
  const margin = { top: 20, right: 10, bottom: 30, left: 30 }
  
  const svg = container
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('class', 'overflow-visible')

  const x = d3.scaleBand()
    .domain(stats.value.map(d => d.date))
    .range([margin.left, width - margin.right])
    .padding(0.4)

  const y = d3.scaleLinear()
    .domain([0, Math.max(24, d3.max(stats.value, d => d.hours) || 0)])
    .nice()
    .range([height - margin.bottom, margin.top])

  // Grid lines
  svg.append('g')
    .attr('class', 'grid text-slate-100')
    .attr('transform', `translate(0,0)`)
    .call(d3.axisLeft(y)
      .tickSize(-width + margin.left + margin.right)
      .tickFormat(() => '')
    )
    .call(g => g.select('.domain').remove())

  // Bars
  const bars = svg.selectAll('.bar')
    .data(stats.value)
    .enter()
    .append('g')

  // Bar background (full height)
  bars.append('rect')
    .attr('x', d => x(d.date)!)
    .attr('y', margin.top)
    .attr('width', x.bandwidth())
    .attr('height', height - margin.bottom - margin.top)
    .attr('rx', 8)
    .attr('fill', '#F1F5F9')

  // Actual data bar
  bars.append('rect')
    .attr('class', 'bar fill-orange-500')
    .attr('x', d => x(d.date)!)
    .attr('y', d => y(d.hours))
    .attr('width', x.bandwidth())
    .attr('height', d => height - margin.bottom - y(d.hours))
    .attr('rx', 8)
    .attr('filter', 'url(#glow)')

  // Glow filter
  const defs = svg.append('defs')
  const filter = defs.append('filter')
    .attr('id', 'glow')
    .attr('x', '-20%')
    .attr('y', '-20%')
    .attr('width', '140%')
    .attr('height', '140%')
  
  filter.append('feGaussianBlur')
    .attr('stdDeviation', '3')
    .attr('result', 'blur')
  
  filter.append('feComposite')
    .attr('in', 'SourceGraphic')
    .attr('in2', 'blur')
    .attr('operator', 'over')

  // X Axis
  svg.append('g')
    .attr('transform', `translate(0,${height - margin.bottom + 10})`)
    .call(d3.axisBottom(x).tickSize(0))
    .call(g => g.select('.domain').remove())
    .selectAll('text')
    .attr('class', 'text-[10px] font-bold text-slate-400 uppercase tracking-wider')

  // Y Axis
  svg.append('g')
    .attr('transform', `translate(${margin.left - 5},0)`)
    .call(d3.axisLeft(y).ticks(5).tickSize(0))
    .call(g => g.select('.domain').remove())
    .selectAll('text')
    .attr('class', 'text-[10px] font-bold text-slate-400')
}

onMounted(() => {
  drawChart()
  window.addEventListener('resize', drawChart)
})

watch(stats, drawChart, { deep: true })
</script>

<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div class="space-y-1">
        <h2 class="text-2xl font-bold text-slate-800 tracking-tight">Analytics</h2>
        <p class="text-xs text-slate-400 font-bold uppercase tracking-widest">Last 7 Days Activity</p>
      </div>
      <div class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-soft border border-slate-50 text-orange-500">
        <BarChart3 class="w-6 h-6" />
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-white rounded-3xl p-5 shadow-soft border border-slate-50 space-y-3">
        <div class="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
          <TrendingUp class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">AVG FAST</div>
          <div class="text-2xl font-extrabold text-slate-800 tracking-tight">
            {{ store.history.length > 0 ? (store.history.reduce((acc, curr) => acc + (curr.endTime ? (new Date(curr.endTime).getTime() - new Date(curr.startTime).getTime()) / 3600000 : 0), 0) / store.history.length).toFixed(1) : 0 }}<span class="text-sm font-bold text-slate-400 ml-1">h</span>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-3xl p-5 shadow-soft border border-slate-50 space-y-3">
        <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
          <Calendar class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">TOTAL SESSIONS</div>
          <div class="text-2xl font-extrabold text-slate-800 tracking-tight">{{ store.history.length }}</div>
        </div>
      </div>
    </div>

    <!-- Chart Card -->
    <div class="bg-white rounded-[40px] p-8 shadow-soft border border-slate-50">
      <div class="flex items-center justify-between mb-8">
        <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fasting Hours</div>
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-orange-500"></div>
          <span class="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Hours</span>
        </div>
      </div>
      
      <div ref="chartRef" class="w-full"></div>
    </div>

    <!-- Insights -->
    <div class="bg-slate-900 rounded-[32px] p-6 text-white relative overflow-hidden">
      <div class="absolute -right-12 -top-12 w-40 h-40 bg-orange-500 rounded-full blur-[80px] opacity-20"></div>
      <div class="relative z-10 space-y-4">
        <div class="flex items-center gap-2 text-orange-400">
          <Zap class="w-4 h-4 fill-current" />
          <span class="text-[10px] font-bold uppercase tracking-[0.2em]">Metabolic Insight</span>
        </div>
        <p class="text-sm font-medium leading-relaxed text-slate-300">
          Your fat-burning efficiency has increased by <span class="text-white font-bold">12%</span> this week. Keep maintaining your 16:8 window for optimal results.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.tick text) {
  font-family: var(--font-sport);
  font-weight: bold;
  letter-spacing: 0.05em;
}
</style>
