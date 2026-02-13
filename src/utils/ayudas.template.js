// src/helpers/emailTemplates.js
import { emailLayout } from './emailLayout.js';
import { renderFiles } from './renderFiles.js';
import { mapTipoAyuda } from './mappers/ayudas.mapper.js';

/* ===========================
   SOLICITUDES DE AYUDA
=========================== */
export function ayudaEmailTemplate(data) {
  const {
    id,
    nombre,
    apellido,
    tipoAyuda,
    otroTipoAyuda,
    motivo,
    comentarioDirectiva,
    archivos
  } = data;

  return emailLayout({
    title: `Nueva Solicitud de Ayuda #${id}`,
    body: `
      <p style="margin-top:0;">
        Se ha registrado una nueva solicitud de ayuda en el sistema de <strong>SGACEDOM</strong>.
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
          <td style="padding:8px; background:#f0f2f5;"><strong>Tipo de Ayuda</strong></td>
          <td style="padding:8px;">${mapTipoAyuda(tipoAyuda, otroTipoAyuda)}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Motivo</strong></td>
          <td style="padding:8px;">${motivo}</td>
        </tr>
      </table>

      <!-- MENSAJE -->
      <div style="margin-top:20px;">
        <p style="margin-bottom:5px;"><strong>Comentario para la Directiva:</strong></p>
        <div style="background:#fafafa; border-left:4px solid #003a8f; padding:12px;">
          ${comentarioDirectiva}
        </div>
      </div>
      ${renderFiles(archivos)}
    `    
  });
}