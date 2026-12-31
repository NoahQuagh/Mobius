<script setup>
import { computed } from 'vue';
import '@shared/style/footer.css';
/*
Exemple d'utilisation :
<Footer :columns="[
    {
        title: 'Raccourcis rapides',
        links: [
            { to: '/dashboard', label: 'Accueil' },
            { to: '/notifications', label: 'Notifications' },
            { to: '/calendar', label: 'Calendrier' },
            { to: '/stats', label: 'Statistiques' },
            { to: '/reports', label: 'Rapports' },
            { to: '/settings', label: 'Paramètres' },
        ],
    }
]" />
*/

defineProps({
  columns: {
    type: Array,
    default: () => []
  },
  brandName: {
    type: String,
    default: 'Mobius'
  },
  slogan: {
    type: String,
    default: 'Votre plateforme collaborative.'
  },
  version: {
    type: String,
    default: '1.0.0'
  }
});

const currentYear = computed(() => new Date().getFullYear());
</script>

<template>
  <footer>
    <section class="footerSection">
      <div v-for="(col, idx) in columns" :key="idx">
        <h4>{{ col.title }}</h4>
        <ul>
          <li v-for="(link, linkIdx) in col.links" :key="linkIdx">
            <a
                v-if="link.external"
                :href="link.to"
                target="_blank"
                rel="noreferrer"
            >
              {{ link.label }}
            </a>
            <a
                v-else-if="link.raw"
                :href="link.to"
            >
              {{ link.label }}
            </a>
            <router-link v-else :to="link.to">
              {{ link.label }}
            </router-link>
          </li>
        </ul>
      </div>

      <div class="footer-logo-wrap">
        <img src="@shared/img/brand.png" :alt="brandName" />

        <div class="fl-text">
          <h2>{{ brandName }}</h2>
          <p class="fl-signature">{{ slogan }}</p>
        </div>
      </div>
    </section>

    <div class="separator" />

    <section class="footerSection footerSection2">
      <p>
        Copyright © {{ currentYear }} {{ brandName }} |
        <a href="/doc?page=privacy">Politique de confidentialité</a> |
        Version {{ version }}
      </p>
    </section>
  </footer>
</template>