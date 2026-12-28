# Implementation Plan: Contenu et projets

**Branch**: `004-contenu-projets` · **Date**: 2026-12-29 · **Spec**: [spec.md](spec.md)

## Summary

Champs facultatifs dans le contrat de la home (domaines, fiches, FAQ), fenêtres `<dialog>` natives
pour les fiches et le résumé, et arrivée au début de la Méthode. Aucune dépendance ajoutée.

## Technical Context

Nuxt 4 / Vue 3 / Tailwind, Laravel 12 + Filament 3. Tests : Vitest, Playwright, PHPUnit.
Cibles : 360 px à 1440 px. Budget : JS de l'accueil au plus +5 % gzip, CLS < 0,1.

## Constitution Check

I SSR : contenu des fenêtres et de la FAQ rendu au serveur ✔ · II moteur inchangé ✔ ·
III `<dialog>`, clavier, mouvement réduit, sans script ✔ · IV ni `COUNT` ni boucle ajoutés ✔ ·
V champs facultatifs validés des deux côtés, fixtures partagées ✔ · VI tests avant code ✔

## Project Structure

```text
shared/homeContent.ts, home-content*.json      contrat (copies : backend/database/data/)
backend/app/Support/HomeContentRules.php       règles miroir
backend/app/Filament/Pages/HomeContent.php     saisie
app/components/ui/AppDialog.vue                fenêtre modale commune (nouveau)
app/components/home/ProjectDialog.vue          fiches en carrousel (nouveau)
app/components/home/ProjectSchema.vue          3 schémas (nouveau)
app/components/home/SkillGrid.vue, FaqSection.vue, QuickView.vue   (nouveaux)
app/components/home/ProjectCards.vue, app/pages/index.vue, app/composables/storyline.ts
```
