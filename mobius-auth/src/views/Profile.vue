<script setup lang="ts">
import '@shared/style/login.css'
import '@shared/style/project/paletteStyle.css'
import '@shared/style/project/tools/logo.css'
import '@shared/style/profile.css'
import { useAuthStore } from '@/store/auth.ts'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Blobatar } from '@blobatar/vue'
import 'blobatar/motion.css'
import  Footer  from '@shared/ui/footers/Footer.vue'


const cdnBaseUrl = (import.meta.env.VITE_CDN_URL ?? '/cdn').replace(/\/$/, '')

const router = useRouter()
const authStore = useAuthStore()
const { user } = storeToRefs(authStore)
const imageError = ref(false)

onMounted(async () => {
  const current = await authStore.getCurrentUser()
  if (!current) {
    await router.replace('/')
  }
})

const handleStudio = () => {
  location.href = '/studio'
}

const handleTogether = () => {
  location.href = '/project'
}

const handleIndex = () => {
  location.href = '/'
}

const handleLogout = async () => {
  await authStore.logout()
  await router.replace('/')
}

const avatarUrl = computed(() => {
  const path = user.value?.avatarFileName
  if (!path) return null

  if (/^https?:\/\//.test(path)) return path

  const cleanPath = path.replace(/^\//, '')
  return `${cdnBaseUrl}/avatars/${cleanPath}`
})

watch(avatarUrl, () => {
  imageError.value = false
})

const userName = computed(() => {
  if (!user.value) return ''
  return `${user.value.firstName ?? ''} ${user.value.lastName ?? ''}`.trim()
})
</script>

<template>
  <button type="button" class="prof-btn-back" @click="handleIndex()"><i class="ti ti-arrow-left"></i>Retour</button>
  <main class="prof-page">
    <section class="prof-panel">
      <div class="prof-header">
        <div v-if="avatarUrl && !imageError" class="prof-pp-container">
          <img
            :src="avatarUrl"
            alt="Photo de profil"
            class="prof-pp"
            @error="imageError = true"
          />
        </div>
        <div v-else class="prof-pp-container prof-pp-blob">
          <Blobatar
            :name="userName || 'Utilisateur'"
            animate="always"
            :size="180"
          />
        </div>

        <div class="prof-identity">
          <h1 class="prof-title">{{ userName || 'Utilisateur' }}</h1>
          <p v-if="user?.email" class="prof-email">{{ user.email }}</p>
        </div>
      </div>

      <div class="prof-divider"></div>

      <div class="prof-apps-grid">
        <button type="button" class="prof-app-card" @click="handleStudio()">
          <div class="prof-app-icon">
            <i class="ti ti-vector-triangle" aria-hidden="true"></i>
          </div>
          <div class="prof-app-info">
            <span class="prof-app-title">Mobius Studio</span>
            <span class="prof-app-desc">Modélisation MCD & UML</span>
          </div>
        </button>

        <button type="button" class="prof-app-card" @click="handleTogether()">
          <div class="prof-app-icon">
            <i class="ti ti-layout-kanban" aria-hidden="true"></i>
          </div>
          <div class="prof-app-info">
            <span class="prof-app-title">Mobius Project</span>
            <span class="prof-app-desc">Gestion de projets & tâches</span>
          </div>
        </button>
      </div>

      <div class="prof-footer">
        <button type="button" class="prof-logout-btn" @click="handleLogout">
          <i class="ti ti-logout" aria-hidden="true"></i>
          <span>Se déconnecter</span>
        </button>
      </div>
    </section>
  </main>
  <Footer :columns="[
    {
      title: 'Raccourcis rapides',
      links: [
        { to: '/', label: 'Accueil', raw: true },
        { to: '/profile', label: 'Profil' },
        { to: '/studio', label: 'Mobius Studio', raw: true },
        { to: '/project', label: 'Mobius Project', raw: true },
      ],
    },
    {
      title: 'Liens utiles',
      links: [
        { to: '/doc?page=help', label: 'Aide', raw: true },
        { to: '/doc?page=doc', label: 'Documentation', raw: true },
        { to: '/', label: 'Signaler un bug', raw: true },
        { to: '/', label: 'Proposer une idée', raw: true },
        { to: '/doc?page=cgu', label: 'Conditions générales', raw: true },
      ],
    },
    {
      title: 'Réseau',
      links: [
        { to: '/', label: 'À propos', raw: true },
        { to: '/', label: 'FAQ', raw: true },
        { to: '/', label: 'Changelog', raw: true },
        { to: 'https://github.com/NoahQuagh/Mobius', label: 'GitHub', external: true },
        { to: '/', label: 'Statut', raw: true },
      ],
    },
  ]" />
</template>
