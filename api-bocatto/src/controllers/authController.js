import * as authService from '../services/authService.js';

// Os controllers só cuidam do HTTP: pegam os dados já validados, chamam o service
// e respondem. Se der erro, ele vai para o tratarErros (erroMiddleware.js).

export async function cadastrar(req, res) {
  const usuario = await authService.cadastrar(req.body);
  res.status(201).json(usuario);
}

export async function login(req, res) {
  const resultado = await authService.login(req.body);
  res.json(resultado);
}

export function me(req, res) {
  res.json(req.usuario);
}
