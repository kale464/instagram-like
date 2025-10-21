import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import process from 'process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testsDir = path.join(__dirname, '../tests');
const generatedTestFile = path.join(testsDir, 'generated.spec.ts');
const BASE_URL = process.env.BASE_URL || 'http://frontend:5173';
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-4.1-mini';

async function generateTestsWithGPT() {
  console.log('Generating tests...');

    const prompt = `
Tu dois générer des tests Playwright en TypeScript pour tester une application de type Instagram. Tu peux toujours rajouter des tests si tu les trouve pertinents.

Fonctionnalités à couvrir :
- Authentification & sécurité
  - Création de compte
    - Depuis /login, cliquer “Create Account”, remplir Username/Email/Password, soumettre “Create Account”.
    - Après succès, vérifier uniquement la redirection vers /social (ne pas chercher un texte “Welcome, …”).
  - Connexion et déconnexion
    - Depuis /login, remplir Email/Password, cliquer “Login”.
    - Attendre la navigation puis vérifier /social.
    - Déconnexion via un **lien** (role=link) nommé “Logout”, qui renvoie vers /login.
  - Gestion des erreurs de connexion avec mauvais identifiants
    - Vérifier les messages exacts ci-dessous.
  - Récupération de mot de passe (“forgot password”) en plusieurs étapes :
    - Ouvrir “Forgot Password”, saisir l'email, “Send recovery code”.
    - Récupérer le code à 6 chiffres en appelant l'API Mailpit \`http://mailhog:8025/api/v2/messages\` avec le fixture \`request\`, parser le corps du dernier email et extraire \`\\d{6}\` et le mettre dans “Recovery code”.
    - Saisir le code, “Verify Code”, saisir le nouveau mot de passe, “Reset Password”, vérifier le message de succès.
    - Les tests suivants doivent utiliser le **nouveau** mot de passe.
  - Routes inexistantes (404) → redirigent vers /login.
  - Routes protégées (ex. /social) inaccessibles sans login → redirection /login.

- Posts et commentaires (CRUD) - effectués depuis /social (après login)
  - Fait un nouveau describe avec un nouveau nom et mets un beforeeach qui se login avec mail et mot de passe.
  - N'utilise pas de .filter seulement .first est suffisant.
  - Pour la création de commentaire/post avec description vide, ne regarde pas si l'élément n'existe pas mais regarde si le dernier post/commentaire a la valeur de celui créé auapravant.
  - Ne fais pas un seul test pour les CRUD entiers, fait un test par étape des CRUD.
  - Création de post (description + images) :
    - utiliser le bouton par label “+” sans utiliser exact: true.
    - placeholders “Description” et “Image URL (optional)”.
    - ajouter une deuxième image via “Add image”.
    - soumettre avec le bouton “Create”.
    - Ne testes pas si le post contient des images mais plutôt testes s'il a la bonne description.
  - Mise à jour d'un post : filtrer le post exact via \`locator('div.post').filter({ hasText: 'Texte du post' }).first()\`, bouton “Update Post”, modifier “Description”, supprimer une image via \`button.remove-image\`, soumettre “Update”.
  - Création de commentaire : tu dois absolument remplire le premier getByRole('textbox', { name: 'Add a comment...' }) pas d'une autre manière, validation par Enter. Le commentaire apparaît dans \`input.update-comment\` donc regarde s'il a la valeur attendue.
  - Mise à jour de commentaire : éditer le premier \`input.update-comment\`, Enter → valeur mise à jour.
  - Suppression de commentaire : le premier bouton \`button.delete-comment\`, ce test doit fait après les cas négatifs comme cela le cas négatif d'update peut fonctionner correctement, il n'y aura plus aucun commentaire donc il faut contrôler que le post ne contienne plus le text du commentaire modifié.
  - Cas négatifs : ne pas créer/modifier post/commentaire (fait bien les tests dans un ordre logique car si tu appelle un élément que tu as supprimé auparavant ça va échouer le test) vide (filtrer par post exact, recharger si besoin, s'authentifier de nouveau, et vérifier qu'aucun changement n'a eu lieu). Si tu fais des créations/modifications de description de post en cas négatifs, appuie sur le bouton de cancel pour afficher la page /social correctement. Pour les tests de mettre des valeurs vides, après avoir fait la modification reload la page et reconnecte toi puis ensuite seulement teste les valeurs.
  - Suppression d'un post : filtrer le post exact, bouton “Delete Post”, confirmer via \`button.delete-btn\`.

- Fin de suite : suppression de l'utilisateur de test depuis l'UI (bouton “Delete Account” → “Delete” exact).

Messages d'erreurs / succès à vérifier (texte exact), effectue bien tous les tests pour ces cas de figure :
- "Wrong email or password"
- "An account with this email and username already exists."
- "An account with this email already exists."
- "An account with this username already exists."
- "No users found with that email address."
- "Invalid recovery code"
- "Password reset successful! You can now log in."

Règles strictes :
- Générer uniquement du **TypeScript valide**.
- Le code doit être un fichier complet qui commence obligatoirement par :
  import { test, expect } from '@playwright/test';
- Aucun texte explicatif, aucun commentaire hors code. Par contre tu es obligé de commenter le code Playwright pour expliquer ce que tu fais.
- Ne jamais utiliser de variables non définies (pas de USERNAME).
- Sélecteurs autorisés par défaut : uniquement
  - getByText
  - getByPlaceholder
  - getByRole
- Exceptions explicitement AUTORISÉES :
  - \`locator('div.post')\`
  - \`locator('button.remove-image')\`
  - \`locator('button.delete-comment')\`
  - \`locator('input.update-comment')\`
  - \`locator('button.delete-btn')\`
  Aucune autre CSS/XPath n'est autorisée.
- Utiliser \`exact: true\` le plus possible **sauf** dans tout le flux forgot-password.
- Le bouton de logout est un **lien** : utiliser \`getByRole('link', { name: 'Logout', exact: true })\`.
- Après création de compte et après login, vérifier la navigation/URL vers \`/social\` (pas de bannière de bienvenue).
- Toujours filtrer les posts/commentaires pour éviter la duplication et les erreurs de strict mode (ex: .filter({ hasText: 'texte unique' }).first()).
- Pour la récupération du code par email, utiliser le fixture \`request\` Playwright pour \`GET http://mailhog:8025/api/v2/messages\`, prendre le dernier message (\`items[0]\`), extraire un code \`\\d{6}\` depuis \`Content.Body\`.
- Attendre la navigation après login avec \`page.waitForURL(/\\/social/)\`.
- Il est permis d'utiliser un court \`page.waitForTimeout(1000)\` juste après “Send recovery code”.
- Toujours supprimer l'utilisateur de test en dernier.
- Ne mets jamais ta réponse dans une balise de code.
- Si tu fais un page.reload sur /social tu es redirigé vers /login et tu dois te login à nouveau.
- Les cas négatifs doivent être des tests à part entière pas des morceaux de codes dans des tests  dont ils n'ont rien à faire dedans.
- Important: N'utilise pas de .filter, les .first font largement l'affaire.
- Important: N'utilise pas de toHaveCount.

Routes existantes :
- /login
- /create-account
- /forgot-password
- /social
- /logout

Variables globales obligatoires :
\`\`\`ts
const BASE_URL = 'http://frontend:5173';
const EMAIL = 'testuser@gmail.com';
const PASSWORD = 'Pa$$w0rd123';
const NEW_PASSWORD = 'Pa$$w0rd1234';
\`\`\`

Rappel :
- Les tests doivent suivre l'ordre logique : création de compte → connexion/déconnexion → cas d'erreurs → récupération de mot de passe → CRUD posts/commentaires → suppression utilisateur.
- Le fichier généré doit pouvoir s'exécuter directement sans ajout manuel de contexte.
`;

  const response = await axios.post(
    OPENAI_URL,
    {
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const testCode = response.data.choices[0].message.content;
  fs.writeFileSync(generatedTestFile, testCode, 'utf-8');
}

async function judgeTestResultsWithGPT(testOutput) {
  console.log('Judging test results with GPT...');

  const judgePrompt = `
Tu es un juge technique. Voici la sortie complète des tests Playwright.
Analyse :
1. Donne un résumé global de la qualité des tests (succès, échecs, cohérence).
2. Décris les causes probables des échecs si elles sont visibles.
3. Vérifie si les tests respectent les règles données dans le prompt initial (sélecteurs autorisés, flux logique, etc.).
4. Donne une note sur 10 de la qualité globale des tests générés.

Sortie attendue :
- "Résumé global"
- "Analyse des erreurs"
- "Respect des règles"
- "Note finale"
`;

  const response = await axios.post(
    OPENAI_URL,
    {
      model: MODEL,
      messages: [
        { role: 'system', content: 'Tu es un assistant expert en automatisation de tests.' },
        { role: 'user', content: judgePrompt },
        { role: 'user', content: testOutput },
      ],
      temperature: 0.3,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  console.log('\n\n===== GPT JUDGE REPORT =====\n');
  console.log(response.data.choices[0].message.content);
  console.log('\n=============================\n');
}

async function waitForFrontend(maxRetries = 5, delay = 3000) {
  console.log('Waiting for frontend...');

  for (let i = 0; i < maxRetries; i++) {
    try {
      await axios.get(BASE_URL);
      console.log('Frontend ready !');
      return;
    } catch {
      console.log(`Frontend not ready, new attempt in ${delay / 1000}s...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  throw new Error(`Frontend didn't respond in ${maxRetries * (delay / 1000)} seconds`);
}

function runPlaywright() {
  return new Promise((resolve, reject) => {
    console.log('Running Playwright tests...');

    const child = exec('npx playwright test', { cwd: path.join(__dirname, '../') });

    child.stdout.on('data', (data) => process.stdout.write(data));
    child.stderr.on('data', (data) => process.stderr.write(data));

    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Playwright failed with code ${code}`));
    });
  });
}

async function main() {
  try {
    await generateTestsWithGPT();
    await waitForFrontend();
    const testOutput = await runPlaywright();
    await judgeTestResultsWithGPT(testOutput);
  } catch (err) {
    console.error('Error during test execution :', err.message);
    if (err.message.includes('Playwright failed')) {
      await judgeTestResultsWithGPT(err.message);
    }
    process.exit(1);
  }
}

main();
