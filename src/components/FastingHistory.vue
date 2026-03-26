<script setup lang="ts">
import { useFastingStore } from '@/stores/fasting'
import { format, parseISO } from 'date-fns'
import { Calendar, Trash2, Droplets, FileText, CheckCircle2, XCircle } from 'lucide-vue-next'

const store = useFastingStore()

const formatDate = (dateStr: string) => {
  return format(parseISO(dateStr), 'MMM d, yyyy')
}

const formatTime = (dateStr: string) => {
  return format(parseISO(dateStr), 'HH:mm')
}

const getActualDuration = (item: any) => {
  if (!item.endTime) return 0
  return (new Date(item.endTime).getTime() - new Date(item.startTime).getTime()) / 3600000
}
</script>

<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div class="space-y-1">
        <h2 class="text-2xl font-bold text-slate-800 tracking-tight">History</h2>
        <p class="text-xs text-slate-400 font-bold uppercase tracking-widest">{{ store.history.length }} Completed Sessions</p>
      </div>
      <div class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-soft border border-slate-50 text-orange-500">
        <Calendar class="w-6 h-6" />
      </div>
    </div>

    <div v-if="store.history.length === 0" class="bg-white rounded-[40px] p-12 text-center space-y-6 shadow-soft border border-slate-50">
      <div class="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto">
        <Calendar class="w-10 h-10 text-slate-200" />
      </div>
      <div class="space-y-2">
        <h3 class="text-xl font-bold text-slate-800 tracking-tight">No history yet</h3>
        <p class="text-slate-400 text-sm max-w-[240px] mx-auto leading-relaxed">Your completed fasting sessions will appear here.</p>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div 
        v-for="item in store.history" 
        :key="item.id"
        class="bg-white rounded-[32px] p-6 flex flex-col gap-6 group hover:shadow-md transition-all duration-300 border border-slate-50"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div 
              :class="[
                'w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-colors',
                getActualDuration(item) >= item.targetDuration 
                  ? 'bg-orange-50 text-orange-600' 
                  : 'bg-red-50 text-red-600'
              ]"
            >
              <span class="text-xl font-bold leading-none">{{ Math.floor(getActualDuration(item)) }}h</span>
              <span class="text-[8px] font-bold uppercase tracking-widest mt-1">Actual</span>
            </div>
            
            <div class="space-y-0.5">
              <div class="font-bold text-lg text-slate-800 tracking-tight flex items-center gap-2">
                {{ formatDate(item.startTime) }}
                <CheckCircle2 v-if="getActualDuration(item) >= item.targetDuration" class="w-4 h-4 text-orange-500" />
                <XCircle v-else class="w-4 h-4 text-red-500" />
              </div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {{ formatTime(item.startTime) }} — {{ item.endTime ? formatTime(item.endTime) : '??:??' }}
                <span class="mx-2 opacity-30">|</span>
                Goal: {{ item.targetDuration }}h
              </div>
            </div>
          </div>

          <button 
            @click="store.deleteHistoryItem(item.id)"
            class="p-2.5 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 class="w-5 h-5" />
          </button>
        </div>

        <!-- Hydration & Notes Summary -->
        <div class="flex flex-wrap gap-3 pt-5 border-t border-slate-50">
          <div class="flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest">
            <Droplets class="w-3.5 h-3.5" />
            {{ item.hydration }} Glasses
          </div>
          
          <div v-if="item.notes" class="flex-1 flex items-start gap-2 bg-slate-50 text-slate-500 px-3 py-1.5 rounded-xl text-xs italic">
            <FileText class="w-3.5 h-3.5 mt-0.5 text-slate-300" />
            <span class="line-clamp-2 leading-relaxed">{{ item.notes }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
