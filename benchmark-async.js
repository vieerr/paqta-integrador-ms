/**
 * benchmark-async.js — Variante de benchmark.js para medir el camino ASÍNCRONO
 * (POST /api/proposals), que solo espera el ACK de svc-agency, no a svc-notifications.
 *
 * Uso: node benchmark-async.js <URL> [numero_de_peticiones]
 * Ej.: node benchmark-async.js http://localhost:3000/api/proposals 200 > docs/bench-asincrono.txt
 */

const url = process.argv[2];
const n = Number(process.argv[3]) || 200;

if (!url) {
  console.error('❌ Falta la URL.\n   Uso: node benchmark-async.js <URL> [numero_de_peticiones]');
  process.exit(1);
}

function percentil(valoresOrdenados, p) {
  const idx = Math.ceil((p / 100) * valoresOrdenados.length) - 1;
  return valoresOrdenados[Math.max(0, idx)];
}

(async () => {
  console.log(`\n▶️  Midiendo ${url}  (${n} peticiones POST)\n`);
  const tiempos = [];
  let errores = 0;

  for (let i = 0; i < n; i++) {
    const inicio = Date.now();
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: `Propuesta bench ${i}`, agencyId: 'demo' }),
      });
      await res.text();
      if (!res.ok) errores++;
    } catch (e) {
      errores++;
    }
    tiempos.push(Date.now() - inicio);
    if ((i + 1) % 50 === 0) process.stdout.write(`  ${i + 1}/${n}\r`);
  }

  tiempos.sort((a, b) => a - b);
  const suma = tiempos.reduce((s, t) => s + t, 0);
  const prom = suma / tiempos.length;

  console.log('\n──────────── RESULTADOS ────────────');
  console.log(`Peticiones        : ${n}`);
  console.log(`Latencia promedio : ${prom.toFixed(2)} ms`);
  console.log(`Latencia p95      : ${percentil(tiempos, 95).toFixed(2)} ms`);
  console.log(`Latencia máx      : ${tiempos[tiempos.length - 1].toFixed(2)} ms`);
  console.log(`Errores           : ${errores}`);
  console.log('────────────────────────────────────');
  console.log('\n📋 Fila para el README:');
  console.log(`| ${url} | ${prom.toFixed(2)} | ${percentil(tiempos, 95).toFixed(2)} | ${tiempos[tiempos.length - 1].toFixed(2)} |\n`);
})();
