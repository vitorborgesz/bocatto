import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UniqueConstraintError } from 'sequelize';

import { env } from '../config/env.js';
import { Usuario } from '../models/index.js';
import { AppError } from '../utils/appError.js';

const RODADAS_BCRYPT = 10;

// Hash de mentira, usado quando o e-mail não existe no login. Assim o tempo de
// resposta fica parecido e não dá para descobrir quais e-mails estão cadastrados.
const HASH_FICTICIO = bcrypt.hashSync('senha-ficticia-para-equalizar-tempo', RODADAS_BCRYPT);

const semSenha = (usuario) => {
  const { senha_hash: _, ...dados } = usuario.get({ plain: true });
  return dados;
};

export function gerarToken(usuario) {
  // O JWT não é criptografado, só codificado. Por isso só vai o id nele.
  return jwt.sign({ sub: String(usuario.id) }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verificarToken(token) {
  // Fixa o algoritmo aqui: quem decide é o servidor, não o token.
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

export async function buscarUsuarioAtivo(id) {
  const usuario = await Usuario.findByPk(id);
  return usuario?.ativo ? usuario : null;
}

// Cadastro sempre cria cliente. Admin só vem do seed.
export async function cadastrar({ nome, email, senha }) {
  const senha_hash = await bcrypt.hash(senha, RODADAS_BCRYPT);

  try {
    const usuario = await Usuario.create({ nome, email, senha_hash, perfil: 'cliente' });
    return semSenha(usuario);
  } catch (erro) {
    // Quem garante o e-mail único é o UNIQUE do banco (um SELECT antes
    // não resolveria duas requisições ao mesmo tempo).
    if (erro instanceof UniqueConstraintError) {
      throw new AppError(409, 'E-mail já cadastrado');
    }
    throw erro;
  }
}

export async function login({ email, senha }) {
  const usuario = await Usuario.unscoped().findOne({ where: { email } });

  // Compara a senha mesmo se o usuário não existir, para demorar o mesmo tempo.
  const senhaOk = await bcrypt.compare(senha, usuario?.senha_hash ?? HASH_FICTICIO);

  if (!usuario || !senhaOk || !usuario.ativo) {
    // Mesma mensagem para e-mail que não existe e para senha errada.
    throw new AppError(401, 'E-mail ou senha inválidos');
  }

  return { token: gerarToken(usuario), usuario: semSenha(usuario) };
}
