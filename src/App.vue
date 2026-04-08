<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useFastingStore } from '@/stores/fasting'
import FastingTimeline from '@/components/FastingTimeline.vue'
import FastingHistory from '@/components/FastingHistory.vue'
import FastingCharts from '@/components/FastingCharts.vue'
import FastingPlans from '@/components/FastingPlans.vue'
import FastingForm from '@/components/FastingForm.vue'
import { Clock, History, Zap, BarChart3, ListChecks, User, Flame, Smartphone, LogOut } from 'lucide-vue-next'

const store = useFastingStore()
const activeTab = ref('tracker')
const showUserDropdown = ref(false)
const deferredPrompt = ref<any>(null)
const isInstalled = ref(false)

// Catch the install prompt as early as possible
const handleBeforeInstallPrompt = (e: Event) => {
  e.preventDefault()
  deferredPrompt.value = e
}

const handleAppInstalled = () => {
  deferredPrompt.value = null
  isInstalled.value = true
}

window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
window.addEventListener('appinstalled', handleAppInstalled)

const installPWA = async () => {
  if (!deferredPrompt.value) return
  
  deferredPrompt.value.prompt()
  const { outcome } = await deferredPrompt.value.userChoice
  
  if (outcome === 'accepted') {
    deferredPrompt.value = null
  }
  showUserDropdown.value = false
}

onMounted(() => {
  store.loadFromLocalStorage()
  
  // Check if already installed
  if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
    isInstalled.value = true
  }
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.removeEventListener('appinstalled', handleAppInstalled)
})
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-orange-500/10 flex flex-col">
    <!-- Header -->
    <header class="flex items-center justify-between px-6 pt-12 pb-4 bg-[#F8FAFC] z-10">
      <div class="flex items-center gap-2">
        <!-- Logo Icon -->
        <img src="/maskable-icon-512x512.png" alt="posoku logo" class="w-10 h-10 object-contain transform rotate-3" />
        <!-- Logo Text -->
        <span class="font-logo text-2xl font-black tracking-tighter text-slate-800 uppercase italic">posoku</span>
      </div>
      <div class="relative">
        <button 
          @click="showUserDropdown = !showUserDropdown"
          class="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 hover:text-slate-600 transition active:scale-95"
        >
          <User class="w-5 h-5" />
        </button>

        <!-- User Dropdown Menu -->
        <div 
          v-if="showUserDropdown"
          class="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[100] animate-in fade-in zoom-in duration-200"
        >
          <!-- Install Option Logic -->
          <div v-if="deferredPrompt" class="px-2 pb-2 mb-2 border-b border-slate-50">
            <button 
              @click="installPWA"
              class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition group"
            >
              <div class="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center group-hover:bg-orange-200 transition">
                <Smartphone class="w-4 h-4" />
              </div>
              <div class="flex flex-col items-start translate-y-[-1px]">
                <span class="text-xs font-bold leading-tight">Install posoku</span>
                <span class="text-[9px] opacity-70 leading-tight">Get the full experience</span>
              </div>
            </button>
          </div>
          
          <!-- Already Installed Status -->
          <div v-else-if="isInstalled" class="px-4 py-2 mb-2 border-b border-slate-50 flex items-center gap-2">
            <div class="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <span class="text-[10px] text-green-600 font-bold uppercase tracking-wider">Aplikasi Terinstal</span>
          </div>

          <!-- Help Text if not ready yet -->
          <div v-else class="px-4 py-2 mb-2 border-b border-slate-50">
             <span class="text-[9px] text-slate-400 italic leading-tight block">Gunakan menu browser "Install App" jika ingin menginstal</span>
          </div>

          <button class="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition text-slate-600 text-sm">
            <User class="w-4 h-4" />
            Profile Settings
          </button>
          <button class="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition text-slate-600 text-sm">
            <LogOut class="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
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
