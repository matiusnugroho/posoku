import { defineStore } from 'pinia'
import { addHours, differenceInSeconds, isAfter, isBefore, parseISO } from 'date-fns'

export interface FastingPlan {
  id: string
  name: string
  duration: number
  preferredStartTime?: string // HH:mm
}

export interface FastingSession {
  id: string
  startTime: string
  endTime: string | null
  targetDuration: number
  completed: boolean
  hydration: number // glasses of water
  notes: string
}

export const useFastingStore = defineStore('fasting', {
  state: () => ({
    currentSession: null as FastingSession | null,
    history: [] as FastingSession[],
    targetDuration: 16,
    showFastingForm: false,
    customPlans: [
      { id: '1', name: 'Standard 16:8', duration: 16 },
      { id: '2', name: 'Warrior 20:4', duration: 20 }
    ] as FastingPlan[],
  }),

  getters: {
    isFasting: (state) => !!state.currentSession && !state.currentSession.completed,
    
    elapsedSeconds: (state) => {
      if (!state.currentSession) return 0
      const start = parseISO(state.currentSession.startTime)
      const now = new Date()
      return Math.max(0, differenceInSeconds(now, start))
    },

    targetSeconds: (state) => (state.currentSession?.targetDuration || state.targetDuration) * 3600,

    progressPercent: (state) => {
      if (!state.currentSession) return 0
      const elapsed = useFastingStore().elapsedSeconds
      const target = useFastingStore().targetSeconds
      return Math.min(100, (elapsed / target) * 100)
    },

    streak: (state) => {
      if (state.history.length === 0) return 0
      let count = 0
      const sortedHistory = [...state.history].sort((a, b) => 
        parseISO(b.startTime).getTime() - parseISO(a.startTime).getTime()
      )
      
      // Simple daily streak calculation
      for (let i = 0; i < sortedHistory.length; i++) {
        if (sortedHistory[i].completed) count++
        else break
      }
      return count
    },

    stages: (state) => {
      if (!state.currentSession) return []
      const start = parseISO(state.currentSession.startTime)
      return [
        { name: 'Blood Sugar Rise', time: addHours(start, 0), description: 'Digesting your last meal.' },
        { name: 'Blood Sugar Fall', time: addHours(start, 4), description: 'Insulin levels start to drop.' },
        { name: 'Sugar Normalization', time: addHours(start, 8), description: 'Liver glycogen is being used.' },
        { name: 'Ketosis Begins', time: addHours(start, 12), description: 'Fat burning starts to accelerate.' },
        { name: 'Heavy Ketosis', time: addHours(start, 16), description: 'Significant fat metabolism.' },
        { name: 'Autophagy', time: addHours(start, 20), description: 'Cellular recycling begins.' }
      ]
    }
  },

  actions: {
    startFasting(duration: number, notes: string = '', startTime?: string) {
      this.targetDuration = duration
      this.currentSession = {
        id: Date.now().toString(),
        startTime: startTime || new Date().toISOString(),
        endTime: null,
        targetDuration: duration,
        completed: false,
        hydration: 0,
        notes: notes
      }
      this.saveToLocalStorage()
    },

    addHydration() {
      if (this.currentSession) {
        this.currentSession.hydration++
        this.saveToLocalStorage()
      }
    },

    updateNotes(notes: string) {
      if (this.currentSession) {
        this.currentSession.notes = notes
        this.saveToLocalStorage()
      }
    },

    stopFasting() {
      if (this.currentSession) {
        this.currentSession.endTime = new Date().toISOString()
        this.currentSession.completed = true
        this.history.unshift({ ...this.currentSession })
        this.currentSession = null
        this.saveToLocalStorage()
      }
    },

    addPlan(plan: Omit<FastingPlan, 'id'>) {
      this.customPlans.push({
        ...plan,
        id: Date.now().toString()
      })
      this.saveToLocalStorage()
    },

    deletePlan(id: string) {
      this.customPlans = this.customPlans.filter(p => p.id !== id)
      this.saveToLocalStorage()
    },

    deleteHistoryItem(id: string) {
      this.history = this.history.filter(item => item.id !== id)
      this.saveToLocalStorage()
    },

    saveToLocalStorage() {
      localStorage.setItem('fasting_flow_data', JSON.stringify({
        currentSession: this.currentSession,
        history: this.history,
        targetDuration: this.targetDuration,
        customPlans: this.customPlans
      }))
    },

    loadFromLocalStorage() {
      const data = localStorage.getItem('fasting_flow_data')
      if (data) {
        const parsed = JSON.parse(data)
        this.currentSession = parsed.currentSession
        this.history = parsed.history || []
        this.targetDuration = parsed.targetDuration || 16
        this.customPlans = parsed.customPlans || [
          { id: '1', name: 'Standard 16:8', duration: 16 },
          { id: '2', name: 'Warrior 20:4', duration: 20 }
        ]
      }
    }
  }
})
