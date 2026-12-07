// Valida o req.body com um schema do Zod.
// Ex.: router.post('/login', validar(loginSchema), controller.login)
// Se estiver tudo certo, troca o req.body pelos dados já limpos.
export const validar = (schema) => (req, res, next) => {
  const resultado = schema.safeParse(req.body ?? {});

  if (!resultado.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: resultado.error.issues.map((problema) => ({
        campo: problema.path.join('.'),
        mensagem: problema.message,
      })),
    });
  }

  req.body = resultado.data;
  return next();
};
