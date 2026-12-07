import { buscarUsuarioAtivo, verificarToken } from '../services/authService.js';
import { AppError } from '../utils/appError.js';

// Confere o "Authorization: Bearer <token>" e coloca o usuário em req.usuario.
export async function autenticar(req, res, next) {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ');

  if (esquema !== 'Bearer' || !token) {
    throw new AppError(401, 'Token não informado');
  }

  let payload;
  try {
    payload = verificarToken(token);
  } catch {
    throw new AppError(401, 'Sessão inválida ou expirada');
  }

  // Busca o usuário no banco: se foi desativado ou apagado, o token não vale mais.
  // O perfil vem do banco e não do token porque pode ter mudado.
  const usuario = await buscarUsuarioAtivo(Number(payload.sub));
  if (!usuario) {
    throw new AppError(401, 'Sessão inválida ou expirada');
  }

  req.usuario = usuario;
  return next();
}

// Deixa passar só os perfis informados. Tem que vir depois do autenticar.
// Ex.: router.get('/pedidos', autenticar, exigirPerfil('admin'), ...)
export const exigirPerfil = (...perfis) => (req, res, next) => {
  if (!perfis.includes(req.usuario?.perfil)) {
    throw new AppError(403, 'Você não tem permissão para acessar este recurso');
  }
  return next();
};
