// Mensajería entre la TV y los celulares. Con Supabase usa Realtime Broadcast
// (no necesita tablas). Sin configurar, usa BroadcastChannel entre pestañas.
import { SUPABASE_URL, SUPABASE_CLAVE } from '../config.js';

export const enLinea = Boolean(SUPABASE_URL && SUPABASE_CLAVE);

// alEstado(true|false) avisa cuando la conexión sube o baja.
export function conectar(codigo, alRecibir, alEstado = () => {}) {
  const nombre = 'todosajugar-' + codigo;
  if (!enLinea) {
    const c = new BroadcastChannel(nombre);
    c.onmessage = e => alRecibir(e.data);
    setTimeout(() => alEstado(true));
    return { enviar: m => c.postMessage(m), cerrar: () => c.close() };
  }
  const cliente = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLAVE, {
    auth: { persistSession: false },
    realtime: { params: { eventsPerSecond: 20 } },
  });
  let listo = false;
  const canal = cliente.channel(nombre, { config: { broadcast: { self: false, ack: false } } });
  canal.on('broadcast', { event: 'm' }, ({ payload }) => alRecibir(payload))
    .subscribe(e => { listo = e === 'SUBSCRIBED'; alEstado(listo); });
  return {
    enviar: m => { if (listo) canal.send({ type: 'broadcast', event: 'm', payload: m }); },
    cerrar: () => { cliente.removeChannel(canal); },
  };
}
