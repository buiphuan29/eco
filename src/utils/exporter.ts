import { SurvivalMission, CharacterStats, GridCell } from '../types/survival';

// Export Completed & Pending Missions, Survival Statistics to CSV format
export function exportMissionsToCSV(
  missions: SurvivalMission[],
  character: CharacterStats,
  daysSurvived: number
) {
  // Gather metrics header
  let csvContent = 'data:text/csv;charset=utf-8,';
  
  // Stats summary section
  csvContent += 'BẢO CÁO HIỆU SUẤT SINH TỒN & CÔNG VIỆC\n';
  csvContent += '------------------------------------\n';
  csvContent += `Thời gian Survived (Ngày),${daysSurvived}\n`;
  csvContent += `Cấp độ Nhân vật,${character.level}\n`;
  csvContent += `Kinh nghiệm (EXP),${character.exp}/${character.maxExp}\n`;
  csvContent += `Kỹ năng: Khai thác,Cấp ${character.skills.gathering}\n`;
  csvContent += `Kỹ năng: Chế tạo,Cấp ${character.skills.crafting}\n`;
  csvContent += `Kỹ năng: Xây dựng,Cấp ${character.skills.construction}\n`;
  csvContent += `Kỹ năng: Sinh tồn,Cấp ${character.skills.survival}\n\n`;
  
  // Mission table headers
  csvContent += 'ID Nhiệm Vụ,Tiêu Đề,Mô Tả,Danh Mục,Mức Độ Ưu Tiên,Trạng Thái,Ngày Tạo,Thưởng EXP\n';
  
  // Clean values for CSV safety
  missions.forEach(m => {
    const title = m.title.replace(/"/g, '""');
    const desc = m.description.replace(/"/g, '""');
    const row = [
      m.id,
      `"${title}"`,
      `"${desc}"`,
      m.category.toUpperCase(),
      m.priority.toUpperCase(),
      m.status.toUpperCase(),
      m.createdAt,
      m.expReward
    ].join(',');
    csvContent += row + '\n';
  });

  // Trigger download process
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `bao_cao_sinh_ton_day_${daysSurvived}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Visual PDF Printer
export function exportMissionsToPDF(
  missions: SurvivalMission[],
  character: CharacterStats,
  daysSurvived: number,
  baseGrid: GridCell[]
) {
  const activeBuildings = baseGrid.filter(c => c.building !== null);
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Vui lòng cho phép hiển thị Popup để xuất báo cáo PDF!');
    return;
  }

  // Generate highly polished HTML designed for print
  const html = `
    <html>
      <head>
        <title>Báo Cáo Sinh Tồn & Hiệu Suất Công Việc - Ngày ${daysSurvived}</title>
        <style>
          body {
            font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #334155;
            padding: 40px;
            margin: 0;
            line-height: 1.5;
          }
          .header {
            border-bottom: 3px solid #10b981;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .app-title {
            font-size: 24px;
            font-weight: 800;
            color: #047857;
            letter-spacing: -0.5px;
          }
          .report-meta {
            font-size: 14px;
            color: #64748b;
            text-align: right;
          }
          .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #1e293b;
            border-left: 4px solid #10b981;
            padding-left: 10px;
            margin-top: 30px;
            margin-bottom: 15px;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 25px;
          }
          .stat-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 15px;
            text-align: center;
          }
          .stat-card h4 {
            margin: 0;
            font-size: 12px;
            color: #64748b;
            text-transform: uppercase;
          }
          .stat-card p {
            margin: 5px 0 0 0;
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 14px;
          }
          th {
            background-color: #f1f5f9;
            color: #475569;
            text-align: left;
            padding: 10px 12px;
            font-weight: 600;
            border-bottom: 2px solid #e2e8f0;
          }
          td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
          }
          .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
          }
          .badge-high { background-color: #fee2e2; color: #991b1b; }
          .badge-medium { background-color: #fef3c7; color: #92400e; }
          .badge-low { background-color: #f0fdf4; color: #166534; }
          .badge-todo { background-color: #f1f5f9; color: #475569; }
          .badge-progress { background-color: #eff6ff; color: #1e40af; }
          .badge-done { background-color: #dcfce7; color: #15803d; }
          .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            border-top: 1px dashed #e2e8f0;
            padding-top: 15px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="app-title">🔴 ECO-SURVIVAL SANDBOX HQ</div>
            <div style="font-size: 13px; color:#64748b;">Hệ Thống Phân Tích & Báo Cáo Hiệu Suất Tự Động</div>
          </div>
          <div class="report-meta">
            <div>Ngày Survived: <strong>Thứ ${daysSurvived}</strong></div>
            <div>Báo cáo xuất tại: <strong>${new Date().toLocaleDateString('vi-VN')}</strong></div>
          </div>
        </div>

        <div class="section-title">Chỉ Số Sinh Tồn Nhân Vật</div>
        <div class="stats-grid">
          <div class="stat-card">
            <h4>Cấp độ Hiện Tại</h4>
            <p>Level ${character.level}</p>
          </div>
          <div class="stat-card">
            <h4>Điểm EXP</h4>
            <p>${character.exp} / ${character.maxExp}</p>
          </div>
          <div class="stat-card">
            <h4>Lượng Skill-point</h4>
            <p>${character.skillPoints} Điểm</p>
          </div>
          <div class="stat-card">
            <h4>Công trình đã dựng</h4>
            <p>${activeBuildings.length} Trạm máy</p>
          </div>
        </div>

        <div class="section-title">Kỹ Năng Đã Tôi Luyện</div>
        <div class="stats-grid">
          <div class="stat-card">
            <h4>Khai thác đá củi</h4>
            <p>Lớp ${character.skills.gathering}</p>
          </div>
          <div class="stat-card">
            <h4>Rèn khuôn cơ khí</h4>
            <p>Lớp ${character.skills.crafting}</p>
          </div>
          <div class="stat-card">
            <h4>Xây cất tường lán</h4>
            <p>Lớp ${character.skills.construction}</p>
          </div>
          <div class="stat-card">
            <h4>Quan sát sống sót</h4>
            <p>Lớp ${character.skills.survival}</p>
          </div>
        </div>

        <div class="section-title">Danh Sách Báo Cáo Nhiệm Vụ Hoàn Thành (Workspace)</div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tiêu Đề Nhiệm Vụ</th>
              <th>Phân Loại</th>
              <th>Mức Ưu Tiên</th>
              <th>Trạng Thái</th>
              <th>Thưởng EXP</th>
            </tr>
          </thead>
          <tbody>
            ${
              missions.length === 0
                ? `<tr><td colspan="6" style="text-align: center; color: #94a3b8;">Không tìm thấy ghi chép nhiệm vụ tương ứng. Lập thêm mục tiêu!</td></tr>`
                : missions
                    .map(
                      m => `
              <tr>
                <td><strong>${m.id}</strong></td>
                <td>${m.title} <div style="font-size: 11px; color: #94a3b8; margin-top:2px;">${m.description}</div></td>
                <td>${m.category.toUpperCase()}</td>
                <td><span class="badge badge-${m.priority}">${m.priority.toUpperCase()}</span></td>
                <td><span class="badge badge-${m.status}">${m.status.toUpperCase()}</span></td>
                <td>+${m.expReward} EXP</td>
              </tr>
            `
                    )
                    .join('')
            }
          </tbody>
        </table>

        <div class="section-title">Cơ Cấu Căn Cứ Đã Xây Dựng (${activeBuildings.length} Ô Đất)</div>
        <ul>
          ${
            activeBuildings.length === 0
              ? '<li style="color: #94a3b8;">Chưa dựng trạm máy nào. Đốn quặng gỗ để xây lều ngay thôi!</li>'
              : activeBuildings
                  .map(
                    b =>
                      `<li><strong>${b.building?.id.toUpperCase()}</strong>: Sức bền ${b.building?.health}/${b.building?.maxHealth} HP (Khởi lập Ngày ${b.building?.createdAtDay})</li>`
                  )
                  .join('')
          }
        </ul>

        <div class="footer">
          Báo cáo tự động được biên soạn bởi EcoSurvival Client. Bảo mật cục bộ 100%. offline-first enabled.
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          }
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
