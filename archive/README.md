# Archivio della versione dinamica

`beatrice-portfolio-dynamic-990b2ba.zip` contiene la versione completa del
portfolio basata su Next.js, Vinext e Cloudflare, salvata dal commit Git
`990b2ba` precedente alla conversione statica.

L'archivio include il codice dell'editor, le API, il database D1, i componenti
React e la configurazione originale. Non include credenziali o file `.env`.

## Ripristino futuro

1. Estrarre lo ZIP in una cartella separata, senza sovrascrivere il sito
   statico corrente.
2. Entrare nella cartella `beatrice-portfolio` estratta.
3. Installare Node.js 22.13 o successivo e pnpm 11.25.
4. Installare le dipendenze indicate dal `package.json` e dal
   `pnpm-lock.yaml` archiviati.
5. Configurare nuovamente Cloudflare, il database D1 e le variabili d'ambiente
   necessarie prima di avviare o pubblicare il sito dinamico.

La stessa versione rimane inoltre recuperabile dalla cronologia Git:

```sh
git archive --format=zip --output=dynamic-version.zip 990b2ba -- beatrice-portfolio
```
