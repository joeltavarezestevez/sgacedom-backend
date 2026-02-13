export function renderFiles(files) {
  if (!files || files.length === 0) return '';

  return `
    <h4>📎 Documentos</h4>
    <ul style="list-style:none;padding:0;">
      ${files
        .map(file => {
          const ext = file.name.split('.').pop()?.toLowerCase();
          let icon = '📁';

          if (ext === 'pdf') icon = '📄';
          else if (['jpg', 'jpeg', 'png'].includes(ext)) icon = '🖼️';

          return `
            <li style="margin-bottom:10px;">
              <a href="${file.url}"
                 target="_blank"
                 style="display:inline-block;padding:10px 15px;
                        background:#eef2f7;border-radius:6px;
                        text-decoration:none;color:#0c4da2;">
                ${icon} ${file.name}
              </a>
            </li>
          `;
        })
        .join('')}
    </ul>
  `;
}