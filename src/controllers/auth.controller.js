import * as authService from '../services/auth.service.js';

export async function login(req, res, next) {
  try {
    const { numero_socio, password } = req.body;

    if (!numero_socio || !password) {
      return res.status(400).json({
        message: 'Datos incompletos',
      });
    }

    const result = await authService.login(numero_socio, password);

    if (!result) {
      return res.status(401).json({
        message: 'Credenciales inválidas',
      });
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
}
