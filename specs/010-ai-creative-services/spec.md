# Feature Specification: Intelligence artificielle et création

**Feature Branch**: `010-ai-creative-services` · **Created**: 2026-12-29 · **Status**: Brouillon

**Input**: mission ÉPURE V3, section 8.

## User Scenarios & Testing *(mandatory)*
1. **US1 (P1)** La scène IA propose six univers (Créer, Comprendre, Organiser, Automatiser, Développer, Apprendre), choisis librement : titre, description, exemple, bénéfice, lien, contact.
2. **US2 (P1)** `/intelligence-artificielle` détaille les domaines et, en second niveau, les notions techniques (RAG, GraphRAG, MCP, LiteLLM, gouvernance), avec l'exemple question-réponse sourcée.

## Requirements *(mandatory)*
- **FR-001**: Réseau neuronal, particules et narration conservés ; aucun nombre de nœuds augmenté.
- **FR-002**: Six univers dans `ia.nodes` (borne actuelle 3 à 6) ; l'introduction tient le rôle de `ia.hub` sans rompre le contrat.
- **FR-003**: Accessible au clavier, en mouvement réduit, sans script ; tout le texte au serveur.
- **FR-004**: Les exemples portent « Exemple » ; aucun gain chiffré annoncé.
- **FR-005**: Droits d'utilisation et validation humaine mentionnés pour la création assistée.

## Success Criteria *(mandatory)*
La scène tient à l'écran aux tailles épinglées ; chaque univers est atteignable en une action.
