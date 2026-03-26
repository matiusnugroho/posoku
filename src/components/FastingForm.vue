<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import { Clock, Calendar, X, Zap, ChevronRight, Info } from 'lucide-vue-next'
import { format } from 'date-fns'

const store = useFastingStore()
const emit = defineEmits(['close'])

const selectedWindow = ref(16)
const initialNotes = ref('')
const useCustomStartTime = ref(false)
const customStartTime = ref(format(new Date(), "yyyy-MM-dd'T'HH:mm"))
const now = ref(new Date())
let timer: any = null

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 60000) // update every minute
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const start = () => {
  const startTime = useCustomStartTime.value ? new Date(customStartTime.value).toISOString() : undefined
  store.startFasting(selectedWindow.value, initialNotes.value, startTime)
  initialNotes.value = ''
  useCustomStartTime.value = false
  store.showFastingForm = false
  emit('close')
}
</script>

<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-slate-800 tracking-tight">New Session</h2>
      <button @click="store.showFastingForm = false" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
        <X class="w-6 h-6" />
      </button>
    </div>

    <div class="space-y-6">
      <!-- Fasting Window Selection -->
      <div class="space-y-3">
        <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">FASTING WINDOW</label>
        <div class="grid grid-cols-1 gap-3">
          <button 
            v-for="plan in store.customPlans" 
            :key="plan.id"
            @click="selectedWindow = plan.duration"
            :class="[
              'p-5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center justify-between group',
              selectedWindow === plan.duration 
                ? 'border-orange-500 bg-orange-50/50 ring-4 ring-orange-500/10' 
                : 'border-slate-100 hover:border-slate-200 bg-white'
            ]"
          >
            <div>
              <div :class="['text-xl font-bold', selectedWindow === plan.duration ? 'text-orange-600' : 'text-slate-700']">
                {{ plan.name }}
              </div>
              <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{{ plan.duration }}h Duration</div>
            </div>
            <ChevronRight :class="['w-5 h-5 transition-transform group-hover:translate-x-1', selectedWindow === plan.duration ? 'text-orange-500' : 'text-slate-300']" />
          </button>
        </div>
      </div>

      <!-- Start Time Toggle -->
      <div class="space-y-3">
        <div class="flex items-center justify-between px-1">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">START TIME</label>
          <button 
            @click="useCustomStartTime = !useCustomStartTime"
            class="text-[10px] font-bold text-orange-500 uppercase tracking-wider"
          >
            {{ useCustomStartTime ? 'RESET TO NOW' : 'SET CUSTOM' }}
          </button>
        </div>
        
        <div v-if="useCustomStartTime" class="relative group">
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors">
            <Calendar class="w-5 h-5" />
          </div>
          <input 
            type="datetime-local" 
            v-model="customStartTime"
            class="w-full bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl py-4 pl-12 pr-4 text-slate-700 font-bold transition-all outline-none"
          />
        </div>
        <div v-else class="bg-slate-50 rounded-2xl p-4 flex items-center gap-3 border-2 border-transparent">
          <Clock class="w-5 h-5 text-slate-400" />
          <span class="text-slate-500 font-bold">Starting now ({{ format(now, 'HH:mm') }})</span>
        </div>
      </div>

      <!-- Notes Input -->
      <div class="space-y-3">
        <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">SESSION NOTES (OPTIONAL)</label>
        <textarea 
          v-model="initialNotes"
          placeholder="Set an intention for this fast..."
          rows="3"
          class="w-full bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl p-4 text-slate-700 font-medium transition-all outline-none resize-none placeholder:text-slate-300"
        ></textarea>
      </div>
    </div>

    <div class="pt-4">
      <button 
        @click="start"
        class="w-full py-5 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-all shadow-orange-glow active:scale-[0.98] flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
      >
        <Zap class="w-5 h-5 fill-current" />
        Begin Fasting
      </button>
      <p class="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-1.5">
        <Info class="w-3 h-3" />
        You can end your session at any time
      </p>
    </div>
  </div>
</template>
