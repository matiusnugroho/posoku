<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import { 
  Zap, 
  Droplet, 
  Plus, 
  Activity, 
  CheckCircle, 
  Clock,
  CircleStop,
  Flame
} from 'lucide-vue-next'
import { format, parseISO, differenceInSeconds } from 'date-fns'

const store = useFastingStore()

const now = ref(new Date())
let timer: any = null

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const currentSession = computed(() => store.currentSession)

const elapsedSeconds = computed(() => {
  if (!store.currentSession) return 0
  const start = parseISO(store.currentSession.startTime)
  return Math.max(0, differenceInSeconds(now.value, start))
})

const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return {
    h: h.toString().padStart(2, '0'),
    m: m.toString().padStart(2, '0'),
    s: s.toString().padStart(2, '0')
  }
}

const timeDisplay = computed(() => formatDuration(elapsedSeconds.value))

const progressPercent = computed(() => {
  if (!store.currentSession) return 0
  const target = store.targetSeconds
  return Math.min(100, (elapsedSeconds.value / target) * 100)
})

const dashOffset = computed(() => {
  const circumference = 666 // 2 * PI * 106
  return circumference - (progressPercent.value / 100) * circumference
})

const fastingStages = [
  { name: 'Sugar Burning', duration: 0, description: 'Tubuh masih menggunakan cadangan glukosa/gula sebagai energi utama.' },
  { name: 'Fat Burning', duration: 12, description: 'Cadangan gula menipis, tubuh mulai beralih membakar lemak untuk energi.' },
  { name: 'Autophagy & Repair', duration: 16, description: 'Proses pembersihan sel rusak (autofagi) dan perbaikan jaringan tubuh dimulai.' },
  { name: 'Growth Hormone Boost', duration: 24, description: 'Hormon pertumbuhan meningkat drastis untuk regenerasi otot dan awet muda.' },
  { name: 'Immune Reset', duration: 48, description: 'Sel imun lama dihancurkan dan diganti dengan sel baru melalui aktivasi stem sel.' },
  { name: 'Maximum Regeneration', duration: 72, description: 'Manfaat metabolik maksimal tercapai, regenerasi sel imun mencapai puncaknya.' }
]

const currentStage = computed(() => {
  const hours = elapsedSeconds.value / 3600
  return [...fastingStages].reverse().find(s => hours >= s.duration) || fastingStages[0]
})

const getStageStatus = (stage: typeof fastingStages[0]) => {
  const hours = elapsedSeconds.value / 3600
  if (hours >= stage.duration) return 'passed'
  if (currentStage.value.name === stage.name) return 'active'
  return 'upcoming'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Empty State -->
    <div v-if="!store.isFasting" class="bg-white rounded-[40px] p-12 text-center space-y-8 shadow-soft border border-slate-50">
      <div class="w-24 h-24 bg-orange-50 rounded-[32px] flex items-center justify-center mx-auto shadow-inner transform rotate-6">
        <Zap class="w-12 h-12 text-orange-500 fill-current" />
      </div>
      <div class="space-y-3">
        <h3 class="text-3xl font-bold text-slate-800 tracking-tight">Ready to start?</h3>
        <p class="text-slate-400 text-sm max-w-[240px] mx-auto leading-relaxed">Choose a plan and begin your journey to metabolic health.</p>
      </div>
      <button 
        @click="store.showFastingForm = true"
        class="w-full py-5 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-all shadow-orange-glow active:scale-[0.98] uppercase tracking-widest text-sm"
      >
        Start Fasting
      </button>
    </div>

    <template v-else>
      <!-- Timer Circular Progress Section -->
      <div class="relative flex flex-col items-center justify-center py-4">
        <svg class="w-64 h-64" viewBox="0 0 240 240">
          <!-- Background Circle -->
          <circle 
            cx="120" cy="120" r="106" 
            stroke="#E2E8F0" stroke-width="12" fill="transparent" />
          <!-- Progress Circle -->
          <circle 
            class="progress-ring__circle text-orange-500 drop-shadow-[0_0_10px_rgba(249,115,22,0.4)]"
            cx="120" cy="120" r="106" 
            stroke="currentColor" stroke-width="12" fill="transparent" 
            stroke-dasharray="666" 
            :stroke-dashoffset="dashOffset" 
            stroke-linecap="round"
            transform="rotate(-90 120 120)"
          />
        </svg>
        
        <!-- Timer Text Inside Circle -->
        <div class="absolute inset-0 flex flex-col items-center justify-center p-8">
          <div class="text-slate-400 text-[10px] font-bold mb-1 flex items-center gap-1.5 uppercase tracking-[0.2em]">
            <div class="w-1.5 h-1.5 rounded-full bg-orange-400"></div>
            Started at {{ format(parseISO(currentSession!.startTime), 'HH:mm') }}
          </div>
          <div class="text-5xl font-black text-slate-800 tracking-tighter tabular-nums">
            {{ timeDisplay.h }}<span class="opacity-30">:</span>{{ timeDisplay.m }}<span class="opacity-30">:</span>{{ timeDisplay.s }}
          </div>
          <div class="mt-2 flex flex-col items-center gap-0.5">
            <div class="text-slate-300 font-bold text-[9px] uppercase tracking-[0.15em]">Goal: {{ currentSession?.targetDuration }}H • {{ Math.round(progressPercent) }}%</div>
          </div>
        </div>
      </div>

      <!-- End Session Action -->
      <div class="flex justify-center -mt-4 mb-6">
        <button 
          @click="store.stopFasting"
          class="group px-8 py-3.5 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white font-bold text-[11px] rounded-full shadow-sm border border-red-100 transition-all hover:shadow-lg hover:shadow-red-500/20 flex items-center gap-2.5 uppercase tracking-[0.2em] active:scale-95"
        >
          <CircleStop class="w-4 h-4 transition-transform group-hover:rotate-90" />
          End Fasting Session
        </button>
      </div>

      <!-- Current State Card -->
      <div class="bg-white rounded-3xl p-5 shadow-soft border border-slate-50 relative overflow-hidden">
        <div class="absolute -right-6 -top-6 w-24 h-24 bg-orange-50 rounded-full blur-2xl opacity-60"></div>
        
        <div class="text-[10px] font-bold tracking-wider text-orange-500 mb-3 uppercase">CURRENT STATE</div>
        <div class="flex items-center gap-4 relative z-10">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30 flex-shrink-0 text-white">
            <Activity class="w-7 h-7" />
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-800 leading-tight">{{ currentStage.name }}</h3>
            <p class="text-sm text-slate-500 mt-1">{{ currentStage.description }}</p>
          </div>
        </div>
      </div>

      <!-- Hydration Card -->
      <div class="bg-white rounded-3xl p-5 shadow-soft border border-slate-50">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-sky-500">
              <Droplet class="w-5 h-5 fill-sky-100" />
            </div>
            <span class="font-bold text-sky-500 tracking-wide text-sm uppercase">HYDRATION</span>
          </div>
          <div class="flex items-end gap-1">
            <span class="text-3xl font-extrabold text-slate-800 leading-none transition-all duration-200">{{ currentSession?.hydration || 0 }}</span>
            <span class="text-slate-400 font-medium text-sm mb-1">/ 8</span>
          </div>
        </div>
        
        <button 
          @click="store.addHydration"
          class="w-full relative group overflow-hidden bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-200"
        >
          <div class="flex items-center justify-center gap-2">
            <Plus class="w-5 h-5" />
            Add Glass
          </div>
        </button>
      </div>

      <!-- Fasting Timeline Card -->
      <div class="bg-white rounded-3xl p-5 shadow-soft border border-slate-50 relative overflow-hidden">
        <div class="text-[10px] font-bold tracking-wider text-orange-500 mb-5 uppercase">FASTING TIMELINE</div>

        <div class="relative border-l-2 border-slate-100 ml-3 space-y-8 pb-2">
          <div 
            v-for="stage in fastingStages" 
            :key="stage.name"
            :class="['relative pl-6 transition-opacity duration-300', getStageStatus(stage) === 'upcoming' ? 'opacity-50' : 'opacity-100']"
          >
            <!-- Indicator -->
            <template v-if="getStageStatus(stage) === 'active'">
              <div class="absolute -left-[13px] top-0 w-6 h-6 rounded-full bg-orange-100 animate-pulse"></div>
              <div class="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-orange-500 border-[3px] border-white shadow-sm"></div>
            </template>
            <div v-else-if="getStageStatus(stage) === 'passed'" class="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-green-400 border-[3px] border-white shadow-sm"></div>
            <div v-else class="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-200 border-[3px] border-white shadow-sm"></div>

            <div class="flex items-center justify-between mb-1">
              <h4 :class="['text-sm font-bold', getStageStatus(stage) === 'active' ? 'text-orange-600' : 'text-slate-700']">
                {{ stage.name }}
              </h4>
              <CheckCircle v-if="getStageStatus(stage) === 'passed'" class="w-4 h-4 text-green-500" />
              <span v-if="getStageStatus(stage) === 'active'" class="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full uppercase">ACTIVE</span>
            </div>
            <p class="text-xs text-slate-500 mb-1 leading-relaxed">{{ stage.description }}</p>
            <p class="text-[10px] font-bold text-slate-300 uppercase tracking-wider">After {{ stage.duration }} hours</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
