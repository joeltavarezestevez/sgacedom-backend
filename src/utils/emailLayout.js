// src/helpers/emailLayout.js
export function emailLayout({ title, body }) {
  return `
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <style>
      body {
        background-color: #f4f6f8;
        font-family: Arial, Helvetica, sans-serif;
        margin:0;
        padding:0;;
      }
      .container {
        max-width: 100%;
        margin: auto;
        background: #ffffff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      }
      .header {
        background: #003a8f;
        padding: 20px;
        text-align: center;
      }
      .header img {
        max-width: 200px;
        display: block;
        margin:0 auto 10px;
      }
      .content {
        padding: 25px;
        color: #333;
        font-size:14px;
        line-height:1.6;
      }
      h2 {
        margin-top: 0;
        color: #ffffff;
        font-size: 20px;
      }
      .footer {
        background: #f0f2f5;
        padding: 15px;
        font-size: 12px;
        text-align: center;
        color: #666;
      }
      .label {
        font-weight: bold;
      }
      .box {
        background: #f0f2f5;
        padding: 12px;
        border-radius: 6px;
        margin: 10px 0;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <img src="https://sgacedom.org/wp-content/uploads/2020/05/WhatsApp-Image-2024-06-28-at-10.45.49-AM.jpeg" alt="SGACEDOM" />
        <h2>${title}</h2>
      </div>
      <div class="content">
        ${body}
      </div>

      <div class="footer">
        Este correo fue generado automáticamente por SGACEDOM.<br />
        Por favor no responda este mensaje.
      </div>
    </div>
  </body>
  </html>
  `;
}
