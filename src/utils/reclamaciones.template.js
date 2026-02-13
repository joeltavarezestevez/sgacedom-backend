// src/helpers/emailTemplates.js
import { emailLayout } from './emailLayout.js';

/* ===========================
   RECLAMACIONES
=========================== */
export function reclamacionEmailTemplate(data) {
  const {
    id,
    nombre,
    apellido,
    motivo,
    titulos,
    mensaje
  } = data;

  return emailLayout({
    title: `Nueva Reclamación #${id}`,
    body: `
      <p style="margin-top:0;">
        Se ha registrado una nueva reclamación en el sistema de <strong>SGACEDOM</strong>.
      </p>

      <!-- BLOQUE INFO -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:15px 0; border-collapse:collapse;">
        <tr>
          <td style="padding:8px; background:#f0f2f5; width:35%;"><strong>ID Reclamación</strong></td>
          <td style="padding:8px;">#${id}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Usuario</strong></td>
          <td style="padding:8px;">${nombre} ${apellido}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Motivo</strong></td>
          <td style="padding:8px;">${motivo}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Obra(s)</strong></td>
          <td style="padding:8px;">${titulos}</td>
        </tr>
      </table>

      <!-- MENSAJE -->
      <div style="margin-top:20px;">
        <p style="margin-bottom:5px;"><strong>Mensaje del autor:</strong></p>
        <div style="background:#fafafa; border-left:4px solid #003a8f; padding:12px;">
          ${mensaje}
        </div>
      </div>
    `
  });
}