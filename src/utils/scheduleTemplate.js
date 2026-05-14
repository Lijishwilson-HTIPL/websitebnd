// Schedule HTML Template Utility
export const getScheduleHTML = (userData = {}) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Schedule Meeting | Hephzibah Technologies</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --primary: #ff7051;
          --primary-light: #fff1ee;
          --primary-dark: #e8553a;
          --bg: #f1f5f9;
          --card: #ffffff;
          --text: #1e293b;
          --text-muted: #64748b;
          --border: #e2e8f0;
          --input-bg: #f8fafc;
        }

        html, body {
          height: 100%;
          font-family: 'Outfit', sans-serif;
          background: var(--bg);
          color: var(--text);
          letter-spacing: -0.01em;
        }

        body {
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
        }

        /* Mobile Adjustments */
        @media (max-width: 768px) {
          body { 
            height: auto; 
            overflow-y: auto; 
            overflow-x: hidden; 
          }
        }

        /* --- Scrollbar --- */
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }

        /* --- Layout Wrappers --- */
        .shell {
          display: flex;
          flex-direction: column;
          height: 100%;
          max-width: 1280px;
          margin: 0 auto;
          width: 100%;
          padding: 0 1.5rem;
        }

        /* --- Header --- */
        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 0;
          flex-shrink: 0;
          border-bottom: 1px solid var(--border);
        }
        .topbar-brand { display: flex; align-items: center; gap: 0.75rem; }
        .topbar-logo {
          width: 36px; height: 36px;
          background: #1e293b;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          color: white; font-size: 11px; font-weight: 900; letter-spacing: 0.05em;
        }
        .topbar-title { font-size: 1rem; font-weight: 700; }
        .topbar-title span { color: var(--text-muted); font-weight: 400; }
        .topbar-avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          overflow: hidden;
          box-shadow: 0 2px 6px rgba(0,0,0,0.12);
        }
        .topbar-avatar img { width: 100%; height: 100%; object-fit: cover; }

        /* --- Main grid --- */
        .main-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 1.25rem;
          flex: 1;
          min-height: 0;
          padding: 1.25rem 0 1rem;
        }

        @media (max-width: 900px) {
          .shell { height: auto; padding: 0 1rem; }
          .main-grid {
            grid-template-columns: 1fr;
            height: auto;
            overflow-y: visible;
            padding: 1rem 0 2rem;
            display: flex;
            flex-direction: column;
          }
          .calendar-col, .form-col { height: auto; overflow: visible; }
          .calendar-card { flex: none; min-height: 400px; }
        }

        /* --- Cards --- */
        .card {
          background: var(--card);
          border-radius: 1.25rem;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          border: 1px solid rgba(0,0,0,0.03);
        }

        /* --- Calendar Column --- */
        .calendar-col {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          min-height: 0;
          overflow-y: auto;
        }

        .calendar-card {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 1.5rem;
          min-height: 0;
        }

        .cal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .main-page-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text);
          margin-bottom: 0.5rem;
          padding-left: 0.5rem;
        }

        .cal-title-group h2 {
          display: none;
        }

        .cal-title-group .step-label {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--primary);
          margin-bottom: 0.2rem;
          display: block;
        }

        .month-nav {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .month-nav button {
          width: 32px; height: 32px;
          border: 1px solid var(--border);
          background: white;
          border-radius: 8px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
          color: var(--text-muted);
        }
        .month-nav button:hover { background: var(--primary); border-color: var(--primary); color: white; }

        #currentMonthStr {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          min-width: 100px;
          text-align: center;
        }

        /* Day labels */
        .day-headers {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.25rem;
          margin-bottom: 0.25rem;
        }

        .day-header-cell {
          text-align: center;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #94a3b8;
          padding: 0.4rem 0;
        }

        /* Calendar grid */
        #calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          grid-auto-rows: 1fr;
          gap: 0.25rem;
          flex: 1;
        }

        .calendar-day {
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.18s;
          color: var(--text);
          user-select: none;
          min-height: 48px;
        }

        .calendar-day:hover:not(.disabled) {
          background: var(--primary-light);
          color: var(--primary);
        }

        .calendar-day.today {
          border: 2px solid var(--primary);
          color: var(--primary);
          font-weight: 800;
        }

        .calendar-day.selected {
          background: var(--primary);
          color: white;
          font-weight: 800;
          box-shadow: 0 4px 12px rgba(255, 112, 81, 0.35);
        }

        .calendar-day.disabled {
          color: #cbd5e1;
          cursor: default;
          pointer-events: none;
        }

        /* Time Slots */
        .time-section {
          padding: 1rem 1.5rem 1.25rem;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }

        .time-section.hidden { display: none; }

        .time-section-label {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--primary);
          margin-bottom: 0.75rem;
          display: block;
        }

        #time-slots {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(85px, 1fr));
          gap: 0.5rem;
        }

        .time-slot {
          padding: 0.6rem 0.5rem;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          text-align: center;
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-muted);
          background: var(--input-bg);
          transition: all 0.18s;
          white-space: nowrap;
        }

        .time-slot:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-light); }
        .time-slot.selected { background: var(--primary); color: white; border-color: var(--primary); box-shadow: 0 3px 10px rgba(255,112,81,0.3); }

        /* --- Form Column --- */
        .form-col {
          overflow-y: auto;
        }

        .form-card {
          padding: 1.5rem;
          padding-bottom: 2.5rem;
          min-height: 100%;
          display: flex;
          flex-direction: column;
        }

        .form-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 0.3rem;
        }

        .form-subtitle {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-bottom: 1.25rem;
        }

        /* Form fields */
        .field-group { margin-bottom: 0.9rem; }

        .field-label {
          display: block;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #94a3b8;
          margin-bottom: 0.4rem;
        }

        .field-input {
          width: 100%;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          padding: 0.7rem 0.9rem;
          font-size: 0.875rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 500;
          background: var(--input-bg);
          color: var(--text);
          outline: none;
          transition: all 0.2s;
        }

        .field-input:focus {
          border-color: var(--primary);
          background: white;
          box-shadow: 0 0 0 3px rgba(255, 112, 81, 0.12);
        }

        .field-input::placeholder { color: #cbd5e1; }

        .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 0.9rem; }

        textarea.field-input { resize: none; }

        /* Summary box */
        .summary-box {
          display: none;
          background: #f0fdf4;
          border: 1.5px solid #bbf7d0;
          border-radius: 10px;
          padding: 0.75rem 1rem;
          margin-bottom: 0.9rem;
        }

        .summary-box.show { display: flex; align-items: center; gap: 0.75rem; }

        .summary-icon {
          width: 32px; height: 32px;
          background: white;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          color: #16a34a;
          flex-shrink: 0;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }

        .summary-label {
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #94a3b8;
          margin-bottom: 0.1rem;
        }

        #summary-text {
          font-size: 0.85rem;
          font-weight: 700;
          color: #15803d;
        }

        /* Submit Button */
        .btn-submit {
          width: 100%;
          padding: 0.85rem;
          background: var(--primary);
          color: white;
          font-size: 0.9rem;
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
          letter-spacing: 0.02em;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 1rem;
          box-shadow: 0 4px 16px rgba(255, 112, 81, 0.28);
        }

        .btn-submit:hover {
          background: var(--primary-dark);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(255, 112, 81, 0.35);
        }

        .btn-submit:active { transform: translateY(0); }

        /* Footer */
        .page-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }

        .footer-text {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #cbd5e1;
        }

        .status-dot {
          width: 8px; height: 8px;
          background: #22c55e;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      </style>
    </head>
    <body>
      <div class="shell">

        <!-- Header -->
        <header class="topbar">
          <div class="topbar-brand">
            <div class="topbar-logo">HT</div>
            <div class="topbar-title">Hephzibah Technologies <span>Meeting Scheduler</span></div>
          </div>
        </header>

        <!-- Main -->
        <div class="main-grid">

          <!-- Calendar + Time -->
          <div class="calendar-col">
            <h2 class="main-page-title">Meeting Calendar</h2>
            <div class="card calendar-card">
              <div class="cal-header">
                <div class="cal-title-group">
                  <span class="step-label">Step 1 — Choose a Date</span>
                  <h2>Meeting Calendar</h2>
                </div>
                <div class="month-nav">
                  <button id="prevMonth" title="Previous Month">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  <span id="currentMonthStr"></span>
                  <button id="nextMonth" title="Next Month">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>

              <div class="day-headers">
                ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<div class="day-header-cell">${d}</div>`).join('')}
              </div>

              <div id="calendar-grid"></div>
            </div>

            <div class="card time-section hidden" id="time-selection-section">
              <span class="time-section-label">Step 2 — Select a Time Slot</span>
              <div id="time-slots"></div>
            </div>
          </div>

          <!-- Form -->
          <div class="form-col">
            <div class="card form-card">
              <div class="form-title">Meeting Details</div>
              <div class="form-subtitle">Fill in your information to confirm the meeting.</div>

              <form id="schedule-form">
                <div class="field-group">
                  <label class="field-label">Full Name</label>
                  <input type="text" id="name" class="field-input" placeholder="John Doe" value="${userData.name || userData.fullname || (userData.firstName ? (userData.firstName + ' ' + (userData.lastName || '')).trim() : '') || ''}" required>
                </div>

                <div class="field-group">
                  <label class="field-label">Email Address</label>
                  <input type="email" id="email" class="field-input" placeholder="john@example.com" value="${userData.email || ''}" required>
                </div>

                <div class="field-group">
                  <label class="field-label">Company / Organization</label>
                  <input type="text" id="organization" class="field-input" placeholder="Acme Corp" value="${userData.organization || userData.company || ''}">
                </div>

                <div class="two-col">
                  <div>
                    <label class="field-label">Duration</label>
                    <select id="duration" class="field-input">
                      <option value="15">15 Minutes</option>
                      <option value="30" selected>30 Minutes</option>
                      <option value="60">60 Minutes</option>
                    </select>
                  </div>
                  <div>
                    <label class="field-label">Topic</label>
                    <select id="topic" class="field-input">
                      <option value="Consultation">Consultation</option>
                      <option value="Support">Technical Support</option>
                      <option value="Sales">Sales Inquiry</option>
                      <option value="Partnership">Partnership</option>
                    </select>
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label">Notes <span style="font-weight:500;text-transform:none;letter-spacing:0;">(Optional)</span></label>
                  <textarea id="notes" rows="3" class="field-input" placeholder="Anything else we should know?"></textarea>
                </div>

                <div class="summary-box" id="selected-summary">
                  <div class="summary-icon">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                  <div>
                    <div class="summary-label">Confirmed For</div>
                    <div id="summary-text"></div>
                  </div>
                </div>

                <button type="submit" class="btn-submit">Schedule Meeting →</button>
              </form>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <footer class="page-footer">
          <span class="footer-text">Hephzibah Technologies Scheduling System • v1.0 • Production Ready</span>
          <div class="status-dot"></div>
        </footer>

      </div>

      <script>
        let currentDate = new Date();
        let selectedDate = null;
        let selectedTime = null;

        let calendarGrid, currentMonthEl, timeSection, timeSlotsGrid, summaryBox, summaryText;

        // Wait for DOM load before selecting elements
        document.addEventListener('DOMContentLoaded', () => {
          calendarGrid   = document.getElementById('calendar-grid');
          currentMonthEl = document.getElementById('currentMonthStr');
          timeSection    = document.getElementById('time-selection-section');
          timeSlotsGrid  = document.getElementById('time-slots');
          summaryBox     = document.getElementById('selected-summary');
          summaryText    = document.getElementById('summary-text');
          
          renderCalendar();
        });

        function renderCalendar() {
          calendarGrid.innerHTML = '';
          const year  = currentDate.getFullYear();
          const month = currentDate.getMonth();

          currentMonthEl.textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(currentDate);

          const firstDay    = new Date(year, month, 1).getDay();
          const daysInMonth = new Date(year, month + 1, 0).getDate();

          const today = new Date(); today.setHours(0,0,0,0);

          for (let i = 0; i < firstDay; i++) {
            calendarGrid.appendChild(document.createElement('div'));
          }

          for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(year, month, day);
            const el = document.createElement('div');
            el.classList.add('calendar-day');
            el.textContent = day;

            if (dateObj < today) {
              el.classList.add('disabled');
            } else {
              if (dateObj.getTime() === today.getTime()) el.classList.add('today');

              if (selectedDate && dateObj.getTime() === selectedDate.getTime()) {
                el.classList.add('selected');
              }

              el.addEventListener('click', () => {
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                el.classList.add('selected');
                selectedDate = dateObj;
                showTimeSlots();
              });
            }

            calendarGrid.appendChild(el);
          }
        }

        function showTimeSlots() {
          timeSection.classList.remove('hidden');
          timeSlotsGrid.innerHTML = '';

          const slots = ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM'];

          slots.forEach(time => {
            const el = document.createElement('div');
            el.classList.add('time-slot');
            el.textContent = time;

            el.addEventListener('click', () => {
              document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
              el.classList.add('selected');
              selectedTime = time;
              updateSummary();
            });

            timeSlotsGrid.appendChild(el);
          });
        }

        function updateSummary() {
          if (selectedDate && selectedTime) {
            summaryBox.classList.add('show');
            const dateStr = selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
            summaryText.textContent = \`\${dateStr} at \${selectedTime}\`;
          }
        }

        document.getElementById('prevMonth').onclick = () => {
          currentDate.setMonth(currentDate.getMonth() - 1);
          renderCalendar();
        };
        document.getElementById('nextMonth').onclick = () => {
          currentDate.setMonth(currentDate.getMonth() + 1);
          renderCalendar();
        };

        document.getElementById('schedule-form').onsubmit = async (e) => {
          e.preventDefault();
          if (!selectedDate || !selectedTime) {
            alert('Please select both a date and a time to continue.');
            return;
          }

          const submitBtn = document.querySelector('.btn-submit');
          submitBtn.disabled = true;
          submitBtn.textContent = 'Scheduling...';

          const urlParams = new URLSearchParams(window.location.search);
          const token = urlParams.get('t');

          const data = {
            token,
            name:         document.getElementById('name').value,
            email:        document.getElementById('email').value,
            organization: document.getElementById('organization').value,
            duration:     document.getElementById('duration').value,
            topic:        document.getElementById('topic').value,
            notes:        document.getElementById('notes').value,
            date:         selectedDate.toISOString().split('T')[0],
            time:         selectedTime,
          };

          try {
            const response = await fetch('/api/schedule/book', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
              alert(\`✅ Meeting confirmed! \${data.date} at \${data.time}. A confirmation email will be sent to \${data.email}.\`);
              submitBtn.textContent = 'Meeting Scheduled ✓';
              document.getElementById('schedule-form').innerHTML = '<div style="text-align:center;padding:3rem;"><h3 style="color:#16a34a;">✅ Meeting Scheduled Successfully</h3><p style="margin-top:1rem;">Check your email for confirmation and calendar invite.</p></div>';
            } else {
              alert('Error: ' + result.error);
              submitBtn.disabled = false;
              submitBtn.textContent = 'Schedule Meeting →';
            }

          } catch (err) {
            alert('Network error. Please try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Schedule Meeting →';
          }

          console.log('[Schedule] Booking submitted:', data);
        };
      </script>
    </body>
    </html>
  `;
};

export const getMessageHTML = (title, message, type = 'info') => {
  const isError = type === 'error' || type === 'expired';
  const iconColor = isError ? '#ff7051' : '#16a34a';
  const iconHtml = isError 
    ? `<svg width="48" height="48" fill="none" stroke="${iconColor}" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
    : `<svg width="48" height="48" fill="none" stroke="${iconColor}" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} | Hephzibah Technologies</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root { --primary: #ff7051; --bg: #f1f5f9; --text: #1e293b; --text-muted: #64748b; }
        
        body {
          font-family: 'Outfit', sans-serif;
          background: var(--bg);
          color: var(--text);
          display: flex;
          align-items: center; justify-content: center;
          height: 100vh;
          padding: 1.5rem;
        }

        .card {
          background: white;
          padding: 3rem 2rem;
          border-radius: 1.5rem;
          box-shadow: 0 10px 25px rgba(0,0,0,0.05);
          max-width: 400px;
          width: 100%;
          text-align: center;
        }

        .icon-box {
          width: 80px; height: 80px;
          background: #f8fafc;
          border-radius: 20px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.5rem;
        }

        h1 { font-size: 1.5rem; font-weight: 800; margin-bottom: 0.75rem; color: #0f172a; }
        p { color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 2rem; }

        .btn {
          display: inline-block;
          background: #1e293b;
          color: white;
          padding: 0.85rem 1.5rem;
          border-radius: 12px;
          text-decoration: none;
          font-weight: 700;
          font-size: 0.9rem;
          transition: all 0.2s;
        }
        .btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

        .logo { 
          font-size: 0.75rem; font-weight: 800; text-transform: uppercase; 
          letter-spacing: 0.1em; color: #94a3b8; margin-top: 3rem; 
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon-box">${iconHtml}</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="https://hephzibahtech.com" class="btn">Return to Website</a>
        <div class="logo">Hephzibah Technologies</div>
      </div>
    </body>
    </html>
  `;
};
