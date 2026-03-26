<script setup lang="ts">
import { ref } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import { Plus, Trash2, Clock, Target, Zap } from 'lucide-vue-next'

const store = useFastingStore()
const newPlanName = ref('')
const newPlanDuration = ref(16)

const addPlan = () => {
  if (newPlanName.value.trim()) {
    store.addPlan({
      name: newPlanName.value,
      duration: newPlanDuration.value
    })
    newPlanName.value = ''
    newPlanDuration.value = 16
  }
}
</script>

<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div class="space-y-1">
        <h2 class="text-2xl font-bold text-slate-800 tracking-tight">Fasting Plans</h2>
        <p class="text-xs text-slate-400 font-bold uppercase tracking-widest">{{ store.customPlans.length }} Active Protocols</p>
      </div>
      <div class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-soft border border-slate-50 text-orange-500">
        <Target class="w-6 h-6" />
      </div>
    </div>

    <!-- Add New Plan Card -->
    <div class="bg-white rounded-[40px] p-8 shadow-soft border border-slate-50 space-y-6">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
          <Plus class="w-5 h-5" />
        </div>
        <h3 class="text-lg font-bold text-slate-800 tracking-tight">Create Protocol</h3>
      </div>
      
      <div class="space-y-4">
        <div class="space-y-2">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Plan Name</label>
          <input 
            v-model="newPlanName"
            type="text"
            placeholder="e.g., Warrior Mode"
            class="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm text-slate-800 focus:ring-2 focus:ring-orange-500/20 transition-all"
          />
        </div>
        <div class="space-y-2">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Duration (Hours)</label>
          <div class="relative">
            <Clock class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              v-model.number="newPlanDuration"
              type="number"
              class="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 text-sm text-slate-800 focus:ring-2 focus:ring-orange-500/20 transition-all"
            />
          </div>
        </div>
      </div>
      
      <button 
        @click="addPlan"
        :disabled="!newPlanName.trim()"
        class="w-full py-4 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
      >
        <Zap class="w-4 h-4 fill-current" />
        Save Protocol
      </button>
    </div>

    <!-- Plans List -->
    <div class="space-y-4">
      <div 
        v-for="plan in store.customPlans" 
        :key="plan.id"
        class="bg-white rounded-3xl p-6 flex items-center justify-between group hover:shadow-md transition-all duration-300 border border-slate-50"
      >
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-orange-500 group-hover:bg-orange-50 transition-colors">
            <Target class="w-7 h-7" />
          </div>
          <div class="space-y-0.5">
            <div class="font-bold text-lg text-slate-800 tracking-tight">{{ plan.name }}</div>
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {{ plan.duration }}H Fasting Window
            </div>
          </div>
        </div>
        
        <button 
          @click="store.deletePlan(plan.id)"
          class="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
        >
          <Trash2 class="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
</template>
