<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import FastingTimeline from '@/components/FastingTimeline.vue'
import FastingHistory from '@/components/FastingHistory.vue'
import FastingCharts from '@/components/FastingCharts.vue'
import FastingPlans from '@/components/FastingPlans.vue'
import FastingForm from '@/components/FastingForm.vue'
import { Clock, History, Zap, BarChart3, ListChecks, User, Flame } from 'lucide-vue-next'

const store = useFastingStore()
const activeTab = ref('tracker')

onMounted(() => {
  store.loadFromLocalStorage()
})
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-orange-500/10 flex flex-col">
    <!-- Header -->
    <header class="flex items-center justify-between px-6 pt-12 pb-4 bg-[#F8FAFC] z-10">
      <div class="flex items-center gap-2">
        <!-- Logo Icon -->
        <div class="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 transform rotate-3 animate-float">
          <Zap class="text-white w-5 h-5 fill-current" />
        </div>
        <!-- Logo Text -->
        <span class="font-logo text-2xl font-black tracking-tighter text-slate-800 uppercase italic">posoku</span>
      </div>
      <button class="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 hover:text-slate-600 transition">
        <User class="w-5 h-5" />
      </button>
    </header>

    <!-- Main Content -->
    <main class="flex-1 overflow-y-auto hide-scrollbar px-6 pb-28">
      <!-- Status Badges Row -->
      <div v-if="activeTab === 'tracker'" class="flex items-start justify-between mt-2 mb-8">
        <div class="flex flex-col gap-2">
          <div class="bg-orange-100 text-orange-600 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider inline-flex items-center gap-1.5 w-max">
            <div class="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></div>
            METABOLIC ENGINE ACTIVE
          </div>
        </div>
        <div class="flex flex-col items-end gap-2 text-right">
          <div class="bg-gradient-to-r from-orange-50 to-red-50 text-orange-600 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border border-orange-100 shadow-sm">
            <Flame class="w-3.5 h-3.5 fill-orange-500" />
            {{ store.streak }} DAY STREAK
          </div>
          <div v-if="store.isFasting" class="text-xs text-slate-400 font-bold uppercase tracking-wider">Goal: <span class="text-slate-800">{{ store.currentSession?.targetDuration }}H</span></div>
        </div>
      </div>

      <div class="max-w-md mx-auto">
        <FastingTimeline v-if="activeTab === 'tracker'" />
        <FastingCharts v-if="activeTab === 'stats'" />
        <FastingPlans v-if="activeTab === 'plans'" />
        <FastingHistory v-if="activeTab === 'history'" />
      </div>
    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white px-6 pb-8 pt-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-slate-100 z-20">
      <div class="max-w-md mx-auto flex items-center justify-between">
        <button 
          @click="activeTab = 'tracker'"
          :class="['flex flex-col items-center gap-1.5 transition-all duration-300 relative', activeTab === 'tracker' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600']"
        >
          <div class="relative">
            <Clock :class="['w-6 h-6', activeTab === 'tracker' ? 'stroke-[2.5px]' : 'stroke-[2px]']" />
            <div v-if="activeTab === 'tracker'" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 border-2 border-white rounded-full"></div>
          </div>
          <span class="text-[10px] font-bold tracking-wider uppercase">TRACKER</span>
        </button>

        <button 
          @click="activeTab = 'stats'"
          :class="['flex flex-col items-center gap-1.5 transition-all duration-300 relative', activeTab === 'stats' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600']"
        >
          <BarChart3 :class="['w-6 h-6', activeTab === 'stats' ? 'stroke-[2.5px]' : 'stroke-[2px]']" />
          <span class="text-[10px] font-bold tracking-wider uppercase">STATS</span>
        </button>

        <button 
          @click="activeTab = 'plans'"
          :class="['flex flex-col items-center gap-1.5 transition-all duration-300 relative', activeTab === 'plans' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600']"
        >
          <ListChecks :class="['w-6 h-6', activeTab === 'plans' ? 'stroke-[2.5px]' : 'stroke-[2px]']" />
          <span class="text-[10px] font-bold tracking-wider uppercase">PLANS</span>
        </button>

        <button 
          @click="activeTab = 'history'"
          :class="['flex flex-col items-center gap-1.5 transition-all duration-300 relative', activeTab === 'history' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600']"
        >
          <History :class="['w-6 h-6', activeTab === 'history' ? 'stroke-[2.5px]' : 'stroke-[2px]']" />
          <span class="text-[10px] font-bold tracking-wider uppercase">HISTORY</span>
        </button>
      </div>
    </nav>

    <!-- Fasting Form Modal -->
    <div v-if="store.showFastingForm" class="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <div 
        class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        @click="store.showFastingForm = false"
      ></div>
      <div class="relative w-full max-w-md bg-white shadow-2xl rounded-[32px] p-8 overflow-hidden">
        <FastingForm @close="store.showFastingForm = false" />
      </div>
    </div>
  </div>
</template>

<style>
/* Global styles are in index.css */
</style>
