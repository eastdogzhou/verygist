<p align="center"><img src="../src/app/icon.png" width="64" height="64" alt=""></p>

# verygist

[简体中文](README.zh-CN.md) · [English](../README.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · Français · [Español](README.es.md)

**Une bibliothèque personnelle pour ce que vous créez avec l’IA.** Relisez vos fiches de cours dans le train, partagez un carnet de randonnée avec une amie ou reprenez le prototype du mois dernier avec un autre assistant.

Déposez votre fichier dans la bibliothèque ou demandez à un assistant connecté de l’y enregistrer. Vous pouvez ensuite le lire sur votre téléphone. Si quelqu’un suggère une modification, transmettez son commentaire à votre IA et conservez la nouvelle version à côté de la première.

**La version officielle en ligne est en préparation.** Elle vous permettra d’utiliser votre bibliothèque sans avoir à installer de serveur. Nous prévoyons un quota gratuit et des formules payantes pour conserver davantage de créations actives et disposer de plus d’espace. Les inscriptions ne sont pas encore ouvertes. Sur une instance en fonctionnement, `/welcome` propose une visite interactive et les instructions pour connecter un assistant. [Feuille de route](../ROADMAP.md) · [Présentation du produit](../PRODUCT.md)

## Un carnet de randonnée, du brouillon à la prochaine sortie

1. **Lire sur le chemin du retour.** Demandez à votre IA de faire un récit de vos notes de randonnée. Déposez le fichier Markdown dans verygist ou demandez à un assistant connecté de l’y enregistrer. Dans le train, ouvrez **Unread (Read later)** sur votre téléphone pour lire le brouillon.
2. **Faire relire le carnet par une amie.** Envoyez à Lin, qui a fait la randonnée avec vous, un lien autorisant les commentaires. Elle peut lire le carnet sans compte avec un lien non répertorié. Une fois connectée, elle peut sélectionner la phrase sur le sommet et demander « À quelle altitude étions-nous ? »
3. **Reprendre le texte avec l’IA de votre choix.** Collez la question de Lin dans un autre assistant ou demandez à un assistant connecté de récupérer le commentaire. Précisez l’altitude et marquez la version révisée comme **Official**. Envoyez au groupe un lien qui pointe vers cette version précise. Il l’affichera encore après vos prochaines modifications.
4. **Préparer la prochaine sortie.** Retrouvez le carnet en cherchant le nom de la crête. Copiez la version actuelle pour y préparer un nouvel itinéraire. Vos amis pourront toujours lire le premier carnet avec le lien que vous leur avez envoyé.

## Déposer un fichier ou connecter votre assistant

| Votre fichier | Ce que voit le lecteur |
| --- | --- |
| Un rapport en Markdown | Une vue de lecture mise en page, avec un sommaire pour passer d’une section à l’autre sur téléphone ou ordinateur. |
| Un tableau de bord ou un prototype HTML | Une page interactive. Dans un dossier ou une archive, le lecteur peut parcourir les fichiers et ouvrir les pages HTML. Pour un projet web, générez les fichiers statiques avant l’envoi. |
| Un PDF ou un document Office | Un lecteur de PDF en ligne. Les documents Office sont conservés dans leur format d’origine. Un aperçu en ligne est disponible si Gotenberg est activé. |

Sur une instance en fonctionnement, déposez votre fichier dans le navigateur. Pour connecter une IA, ouvrez `/welcome#connect`, choisissez **WorkBuddy** ou **Codex**, collez les instructions dans votre conversation et suivez les étapes pour autoriser l’accès à votre compte. Demandez ensuite « Enregistre ce rapport dans ma bibliothèque. » Les autres assistants peuvent se connecter à `/mcp` via MCP distant ou lire `/for-agents.md`. Vos créations sont privées par défaut. Choisissez qui peut les ouvrir avant de les partager. [Guide de connexion](MCP.md) · [Skill pour agents](../skills/verygist/SKILL.md) · [CLI](../cli/README.md)

## Le projet open source

verygist s’appuie sur [artifact-site](https://github.com/lexmount/artifact-site), qui permet de publier facilement des fichiers finalisés, de les partager par lien et d’en conserver les versions. Ce dépôt contient la bibliothèque, les outils de lecture et de relecture et les intégrations sur lesquels repose la future version en ligne. Vous pouvez examiner la façon dont vos créations sont conservées et partagées, connecter vos propres outils, proposer un correctif ou héberger le logiciel sous licence Apache-2.0.

**Essayer en local.** Avec Git, Make, Bash, Docker 24 ou ultérieur et Compose 2.24 ou ultérieur, exécutez les commandes suivantes. Sous Windows, utilisez WSL2 avec l’intégration Docker.

```bash
git clone https://github.com/eastdogzhou/verygist.git
cd verygist
cp .env.example .env
make build up
```

Ouvrez **http://127.0.0.1:4300** et déposez-y un rapport. Cette adresse locale fonctionne sur l’ordinateur qui héberge verygist. Pour lire le rapport sur votre téléphone, le partager avec des amis ou connecter un assistant dans le cloud, suivez le guide d’auto-hébergement pour configurer une adresse accessible et les droits d’accès.

- **Exploiter une instance** · [Installation sur un serveur et sauvegardes](../SELFHOST.md) · [Déploiement avec plusieurs réplicas](../DEPLOY.md) · [Configuration](../.env.example)
- **Comprendre le fonctionnement** · [Architecture](../ARCHITECTURE.md) · [Isolation des aperçus et sécurité](../SECURITY.md) · [Limites de l’hébergement](../src/content/publish-skill.md)
- **Contribuer** · [Développement et signature DCO](../CONTRIBUTING.md) · [Journal des modifications](../CHANGELOG.md) · [Signaler un problème](https://github.com/eastdogzhou/verygist/issues)

## Licence et crédits

© 2026 Victor Zhou. Distribué sous licence [Apache-2.0](../LICENSE). Basé sur artifact-site, © 2025–2026 LexMount. Les crédits du projet d’origine et des composants tiers figurent dans [NOTICE](../NOTICE).
