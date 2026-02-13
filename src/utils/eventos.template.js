// src/helpers/emailTemplates.js
import { emailLayout } from './emailLayout.js';
import { renderFiles } from './renderFiles.js';
import { mapTipoEvento } from './mappers/eventos.mapper.js';

/* ===========================
   SOLICITUDES DE AYUDA
=========================== */
export function eventoEmailTemplate(data) {
  const {
    id,
    nombreEvento,
    tipoActividad,
    otroTipoActividad,
    lugar,
    provincia,
    municipio,
    fecha,
    hora,
    enlaceUbicacion,
    observaciones,
    interpretes,
    nombre,
    apellido,
    archivos
  } = data;

  return emailLayout({
    title: `Nuevo Reporte de Evento #${id}`,
    body: `
      <p style="margin-top:0;">
        Se ha reportado un nuevo evento en la app de <strong>SGACEDOM</strong>.
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="margin:15px 0; border-collapse:collapse;">
        <tr>
          <td style="padding:8px; background:#f0f2f5; width:35%;"><strong>ID Reporte</strong></td>
          <td style="padding:8px;">#${id}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Reportado Por</strong></td>
          <td style="padding:8px;">${nombre} ${apellido}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Evento</strong></td>
          <td style="padding:8px;">${nombreEvento}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Tipo de Evento</strong></td>
          <td style="padding:8px;">${mapTipoEvento(tipoActividad, otroTipoActividad)}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Intérprete(s)</strong></td>
          <td style="padding:8px;">${interpretes}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Fecha</strong></td>
          <td style="padding:8px;">${formatFechaHora(fecha, hora)}</td>
        </tr>
        <tr>
          <td style="padding:8px; background:#f0f2f5;"><strong>Lugar</strong></td>
          <td style="padding:8px;">${formatLugar({ lugar, municipio, provincia })}</td>
        </tr>

        ${renderUbicacion(enlaceUbicacion)}
      </table>

      <div style="margin-top:20px;">
        <p style="margin-bottom:5px;"><strong>Observaciones:</strong></p>
        <div style="background:#fafafa; border-left:4px solid #003a8f; padding:12px;">
          ${observaciones || '—'}
        </div>
      </div>

      ${renderFiles(archivos)}
    `
  });
}

function formatFechaHora(fecha, hora) {
  if (!fecha) return '';
  
  // Aseguramos hora válida
  const safeHora = hora || '00:00:00';

  // Aseguramos fecha válida  
  const safeFecha = fecha.toISOString().split('T')[0];

  // ISO 8601 compatible
  const isoString = `${safeFecha}T${safeHora}`;

  const date = new Date(isoString);

  //if (isNaN(date.getTime())) return '';

  const fechaFormateada = date.toLocaleDateString('es-DO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const horaFormateada = date.toLocaleTimeString('es-DO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return `${fechaFormateada} · ${horaFormateada}`;
}

function formatLugar({ lugar, municipio, provincia }) {
  return [lugar, municipio, provincia].filter(Boolean).join(', ');
}

function renderUbicacion(enlaceUbicacion) {
  if (!enlaceUbicacion) return '';

  return `
    <tr>
      <td style="padding:8px; background:#f0f2f5;">
        <strong>Ubicación</strong>
      </td>
      <td style="padding:8px;">
        <a href="${enlaceUbicacion}" 
           target="_blank"
           style="
             display:inline-block;
             background:#003a8f;
             color:#ffffff;
             text-decoration:none;
             padding:8px 14px;
             border-radius:6px;
             font-size:14px;
             font-weight: 600;
           ">
          📍 Ver ubicación del evento
        </a>
      </td>
    </tr>
  `;
}