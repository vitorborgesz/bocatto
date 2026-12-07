import { useMemo, useSyncExternalStore } from 'react';

// Lê e salva JSON no localStorage e avisa quem está usando
// (useArmazenamentoLocal) para a tela atualizar na hora.

export const CHAVES = {
  sessao: 'bocatto:sessao', // { token, usuario }
  carrinho: 'bocatto:carrinho', // { itens }
};

const EVENTO = 'bocatto:armazenamento';

export function lerLocal(chave) {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(chave));
  } catch {
    return null;
  }
}

export function salvarLocal(chave, valor) {
  if (valor === null || valor === undefined) {
    localStorage.removeItem(chave);
  } else {
    localStorage.setItem(chave, JSON.stringify(valor));
  }
  // O evento "storage" só dispara nas outras abas, esse aqui avisa a aba atual.
  window.dispatchEvent(new Event(EVENTO));
}

function assinarLocal(avisar) {
  window.addEventListener('storage', avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener('storage', avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

// --- Hook para os componentes ---

const lerNoServidor = () => undefined;

// Valor salvo no localStorage (já em objeto), atualizado sempre que muda.
// Retorna undefined no servidor e na hidratação (ainda não dá para saber)
// e null quando não tem nada salvo.
export function useArmazenamentoLocal(chave) {
  // Tem que ler a string e converter depois, porque o snapshot precisa ser o mesmo
  // valor entre renders (um JSON.parse aqui criaria um objeto novo toda vez).
  const texto = useSyncExternalStore(assinarLocal, () => localStorage.getItem(chave), lerNoServidor);

  return useMemo(() => {
    if (texto === undefined) return undefined;
    try {
      return JSON.parse(texto);
    } catch {
      return null;
    }
  }, [texto]);
}
