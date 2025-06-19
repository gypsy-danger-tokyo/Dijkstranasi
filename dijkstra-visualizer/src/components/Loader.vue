<template>
  <div>
    <MapView :city="'delhi'" :theme="theme" />
  </div>
</template>

<script setup>
import { defineProps } from 'vue'
import MapView from './MapView.vue'

const props = defineProps({
  city: {
    type: String,
    required: true
  },
  theme: {
    type: String,
    required: true
  }
})
</script> 