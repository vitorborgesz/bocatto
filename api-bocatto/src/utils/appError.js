// Erro "esperado" da aplicação, já com o status HTTP.
// Ex.: throw new AppError(404, 'Produto não encontrado')
// O tratarErros (erroMiddleware.js) transforma em resposta JSON.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
