---
slug: ai-models-autumn-2026
title: La vague de modèles de l'automne 2026 : ce qui change pour celles et ceux qui construisent avec l'IA
excerpt: Gemini 4, GPT-6.2, Claude Fable 5.2 et une avalanche d'énormes modèles open-weight sont sortis en quelques semaines. Voici ma carte d'ingénieure de ce qui a vraiment changé, et comment je choisirais un modèle aujourd'hui.
tags: llm, ai-models, open-weight
---

Tous les quelques mois, le classement change. Mais cet automne était différent : en huit semaines environ, **chaque grand laboratoire a sorti un nouveau modèle phare**, et le monde open-weight a rattrapé son retard plus vite que jamais. Je passe l'essentiel de mon temps à construire des assistants RAG et des agents. Alors plutôt qu'une liste de buzz, voici ce qui compte vraiment quand on construit avec ces modèles.

*État des lieux au 30 novembre 2026. Sauf mention contraire, les scores cités sont ceux publiés par les laboratoires eux-mêmes : ce sont des affirmations, pas des verdicts.*

## Les trois grands, en un paragraphe chacun

**Google : Gemini 4.** Google a lancé toute une famille : **Gemini 4 Argon** (disponible le 13 octobre), **Gemini 4 Carbon** (10 novembre, son modèle de raisonnement le plus avancé, d'abord confié à des partenaires en cyberdéfense), puis **Hydrogen** (12 nov.) et **Neon** (18 nov.), deux modèles plus légers dérivés de Carbon. Le point marquant : sur le test *Omniscience* d'Artificial Analysis, qui récompense un modèle qui dit « je ne sais pas » plutôt que d'inventer, Carbon obtient le meilleur score de tous les modèles testés. Ce score reste 54 sur une échelle de −100 à +100 : les hallucinations reculent, mais ne disparaissent pas.

**OpenAI : GPT-6.2 Astra et GPT-6.2 Sol.** Astra est le modèle de pointe pour les projets les plus difficiles ; Sol, le modèle efficace du quotidien. OpenAI a baissé de 20 % le prix d'Astra par rapport à GPT-6 Astra (8 $ / 40 $ par million de tokens) et affirme que Sol reste à un demi-point d'Astra sur son benchmark de code, pour environ un cinquième du coût. À noter : OpenAI classe ces deux modèles au niveau *Critique* pour la cybersécurité et les a lancés avec des garde-fous renforcés.

**Anthropic : Claude Fable 5.2 et Mythos 5.2** (9 novembre). Il s'agit du même modèle : Fable est accessible à tous, Mythos est réservé à des organisations vérifiées en cybersécurité et en sciences du vivant. Anthropic annonce 69,9 % sur FrontierSWE v2 et 89,3 % sur OSWorld 2.1 (utilisation d'un ordinateur), avec des réponses jusqu'à 30 % plus rapides que les versions 5.1. Fait intéressant : Anthropic recommande toujours **Claude Opus 5.5** (septembre) comme meilleur modèle du quotidien pour la plupart des usages.

## Les modèles open-weight sont désormais *gigantesques* (et intelligemment creux)

C'est la partie qui m'enthousiasme le plus. Les modèles open-weight sont maintenant des **mixtures d'experts** à l'échelle des modèles de pointe : énormes au total, mais seule une petite partie du réseau travaille pour chaque token, ce qui les rend abordables à faire tourner.

| Modèle | Sortie | Paramètres totaux / actifs | Contexte |
|---|---|---|---|
| Kimi K3.1 Pro (Moonshot) | poids le 4 nov. | 2,8T / 104B | 1M |
| Qwen3.8 open weights (Alibaba) | 12 août | 2,4T / 95B | n.c. |
| Mistral Large 4 | poids le 29 oct. | 1T / 49B | 1M |
| Muse Spark Open (Meta) | 15 oct. | 816B / 42B | 1M |
| DeepSeek V4.1-Flash | 10 sept. | 552B / 8–16B | 1M |

Deux points d'attention : les **licences** et la **taille**. Beaucoup de ces modèles sont « ouverts » sous conditions. Kimi K3.1 Pro et Muse Spark Open exigent un accord séparé pour un service hébergé au-delà de 20 M$ de chiffre d'affaires, et le grand modèle Qwen3.8 au-delà de 50 M$. Et on ne fait pas tourner 1 000 milliards de paramètres sur un portable. Pour du local, les petits frères comptent davantage : **Qwen3.8-27B** (Apache 2.0) ou **Muse Glimmer 30B** (Apache 2.0) sont le genre de modèles que je brancherais sur Ollama pour un RAG on-premise, comme celui de mon projet de fin d'études.

## Quatre tendances que je retiens

1. **Les agents et l'utilisation d'ordinateur deviennent LE benchmark.** Chaque lancement met en avant « il sait utiliser des logiciels » : OSWorld, Terminal-Bench, tâches longues en plusieurs étapes. La qualité du chat n'est plus l'argument ; *finir le travail*, si.
2. **Les capacités cyber sont de plus en plus encadrées.** Mythos 5.2 est réservé à des organisations vérifiées, Gemini 4 Carbon est d'abord passé par des équipes de cyberdéfense, et OpenAI a renforcé ses garde-fous. Les modèles puissants sortent de plus en plus par étapes.
3. **Les prix continuent de baisser au sommet.** Opus 5.5 et GPT-6.2 Astra ont chacun baissé leurs prix d'environ 20 % par rapport à leurs prédécesseurs, et les versions « rapides » se rapprochent des modèles phares.
4. **L'honnêteté devient mesurable.** Les benchmarks qui pénalisent les mauvaises réponses données avec assurance font désormais partie des annonces. Excellente nouvelle pour le RAG, où *fiable* vaut mieux que *éloquent*.

## Comment je choisirais un modèle aujourd'hui

- **Prototyper vite :** commencer par une version efficace (GPT-6.2 Sol, Gemini 4 Hydrogen ou Neon, Claude Sonnet 5.5). Monter en gamme seulement quand vos tests l'exigent.
- **Tâches agentiques longues ou code difficile :** comparer les modèles phares (GPT-6.2 Astra, Claude Fable 5.2 ou Opus 5.5, Gemini 4 Carbon) *sur vos propres tâches*. Les tableaux des éditeurs se contredisent.
- **Données privées ou on-premise :** choisir un modèle open-weight dont vous avez vraiment lu la licence, adapté à votre matériel, avec de la recherche documentaire et une évaluation de la fidélité des réponses.
- **Toujours :** construire d'abord un petit jeu d'évaluation. Cinquante questions bien choisies m'en ont appris plus sur mon assistant RAG que n'importe quel classement.

Le rythme ne ralentit pas. La compétence la plus utile n'est donc pas de savoir *quel* modèle est le meilleur cette semaine, mais d'avoir une méthode rapide et honnête pour tester le suivant.

---

**Sources :** [Anthropic : Claude Fable 5.2 & Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2) · [Anthropic : Claude Opus 5.5](https://www.anthropic.com/claude-opus-5-5) · [OpenAI : GPT-6.2 Astra et Sol](https://openai.com/index/introducing-gpt-6-2-astra-sol) · [Gemini (Wikipédia)](https://en.wikipedia.org/wiki/Gemini_(language_model)) · [Tom's Hardware sur Gemini 4 Carbon](https://www.tomshardware.com/tech-industry/artificial-intelligence/google-reveals-new-gemini-4-carbon-ai-model-narrowly-beating-claude-opus-5-5-frontier-ai-model-is-also-the-least-likely-to-hallucinate-benchmarks-claim) · [Qwen (Wikipédia)](https://en.wikipedia.org/wiki/Qwen) · [Thunder Compute : meilleurs LLM open source, nov. 2026](https://www.thundercompute.com/blog/best-open-source-llms)
