(function () {
  const API = '/api';
  let sessionId = null;
  let verificationStep = 'registration'; // registration | phone | otp_optional | otp
  let registrationNumber = '';
  let phone = '';

  const $ = (id) => document.getElementById(id);
  const show = (el) => el && el.classList.remove('hidden');
  const hide = (el) => el && el.classList.add('hidden');

  const verificationSection = $('verification-section');
  const mainLayout = $('main-layout');
  const verificationForm = $('verification-form');
  const verificationTitle = $('verification-title');
  const verificationHint = $('verification-hint');
  const fieldRegistration = $('field-registration');
  const fieldPhone = $('field-phone');
  const fieldOtp = $('field-otp');
  const verifyBtn = $('verify-btn');
  const requestOtpBtn = $('request-otp-btn');
  const verificationError = $('verification-error');
  const chatMessages = $('chat-messages');
  const chatForm = $('chat-form');
  const chatInput = $('chat-input');
  const studentNameEl = $('student-name');
  const headerStudentNameEl = $('header-student-name');
  const logoutBtn = $('logout-btn');
  const sidebarLogout = $('sidebar-logout');
  const voiceBtn = $('voice-btn');
  const sidebarToggle = $('sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const mainBody = document.querySelector('.main-body');

  // Load saved settings on page load
  loadSettings();

  function showError(msg) {
    verificationError.textContent = msg || '';
    verificationError.classList.toggle('hidden', !msg);
  }

  async function api(path, body) {
    const res = await fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  }

  function setStep(step) {
    verificationStep = step;
    showError('');
    hide(fieldRegistration);
    hide(fieldPhone);
    hide(fieldOtp);
    verifyBtn.textContent = 'Continue';

    if (step === 'registration') {
      show(fieldRegistration);
      verificationTitle.textContent = 'Verify your identity';
      verificationHint.textContent = 'Enter the student registration number to continue.';
    } else if (step === 'phone') {
      show(fieldPhone);
      verificationTitle.textContent = 'Enter registered phone number';
      verificationHint.textContent = 'Enter the parent phone number linked to this student.';
    } else if (step === 'otp') {
      show(fieldOtp);
      verificationTitle.textContent = 'Enter OTP';
      verificationHint.textContent = 'Enter the 6-digit OTP sent to your mobile.';
      verifyBtn.textContent = 'Verify OTP';
    }
  }

  verificationForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    const reg = ($('registrationNumber') && $('registrationNumber').value || '').trim();
    const ph = ($('phone') && $('phone').value || '').trim();
    const otpVal = ($('otp') && $('otp').value || '').trim();

    // Validate registration number format
    if (verificationStep === 'registration') {
      if (!reg) {
        showError('Please enter registration number');
        return;
      }
    }

    // Validate phone number format
    if (verificationStep === 'phone') {
      if (!ph) {
        showError('Please enter phone number');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(ph)) {
        showError('Please enter valid 10-digit mobile number');
        return;
      }
    }

    try {
      if (verificationStep === 'registration') {
        const data = await api('/auth/verify-registration', { registrationNumber: reg });
        registrationNumber = reg;
        setStep('phone');
      } else if (verificationStep === 'phone') {
        const data = await api('/auth/verify-phone', { registrationNumber, phone: ph });
        phone = ph;
        await api('/auth/request-otp', { registrationNumber, phone });
        setStep('otp');
      } else if (verificationStep === 'otp') {
        const data = await api('/auth/verify-otp', { registrationNumber, phone, otp: otpVal });
        sessionId = data.sessionId;
        onVerified(data.studentName);
      }
    } catch (err) {
      showError(err.message || 'Something went wrong.');
    }
  });

  if (requestOtpBtn) {
    requestOtpBtn.addEventListener('click', async () => {
      showError('');
      try {
        const data = await api('/auth/request-otp', { registrationNumber, phone });
        setStep('otp');
      } catch (err) {
        showError(err.message || 'Failed to send OTP.');
      }
    });
  }

  function onVerified(name) {
    hide(verificationSection);
    show(mainLayout);
    if (studentNameEl) studentNameEl.textContent = name || 'Student';
    if (headerStudentNameEl) headerStudentNameEl.textContent = name || 'Student';
    chatInput.focus();
    sendInitialAIMessage(name);
  }

  function sendInitialAIMessage(parentName) {
    const welcomeMessage = `Hello ${parentName}'s Parent! 👋\n\nWelcome to Vignan's Parent Portal! I'm your EduParent Assistant, here to help you track your child's academic progress.\n\nI can help you with:\n📊 Attendance details\n🎓 CGPA and marks\n⚠️ Backlogs and academic status\n💳 Fee information\n📅 Exam schedules\n📢 Notifications\n👨‍🏫 Faculty contacts\n\nWhat would you like to check today? Use the quick reply buttons below or just type your question!`;
    appendMessage(false, welcomeMessage);
  }

  function logout() {
    sessionId = null;
    registrationNumber = '';
    phone = '';
    verificationStep = 'registration';
    setStep('registration');
    if ($('registrationNumber')) $('registrationNumber').value = '';
    if ($('phone')) $('phone').value = '';
    if ($('otp')) $('otp').value = '';
    hide(mainLayout);
    show(verificationSection);
  }

  if (logoutBtn) logoutBtn.addEventListener('click', logout);
  if (sidebarLogout) sidebarLogout.addEventListener('click', logout);
  
  // Sidebar toggle functionality
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function () {
      const isCollapsed = sidebar.classList.contains('collapsed');
      
      if (isCollapsed) {
        sidebar.classList.remove('collapsed');
        mainBody.classList.remove('sidebar-collapsed');
        sidebarToggle.classList.remove('collapsed');
        localStorage.setItem('sidebarCollapsed', 'false');
      } else {
        sidebar.classList.add('collapsed');
        mainBody.classList.add('sidebar-collapsed');
        sidebarToggle.classList.add('collapsed');
        localStorage.setItem('sidebarCollapsed', 'true');
      }
    });
  }

  // Settings persistence functions
  function loadSettings() {
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    console.log('Loading theme:', savedTheme);
    
    // Force apply theme immediately
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    
    // Load language
    const savedLanguage = localStorage.getItem('language') || 'en';
    console.log('Loading language:', savedLanguage);
    
    // Apply saved language
    if (savedLanguage && window.changeLanguage) {
      window.changeLanguage(savedLanguage);
    }
    
    // Update language selector
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
      languageSelect.value = savedLanguage;
    }
    
    // Load sidebar state
    const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    if (sidebarCollapsed) {
      sidebar.classList.add('collapsed');
      mainBody.classList.add('sidebar-collapsed');
      sidebarToggle.classList.add('collapsed');
    }
    
    // Load other settings
    const notifications = localStorage.getItem('notifications') !== 'false';
    const voiceEnabled = localStorage.getItem('voiceEnabled') !== 'false';
    
    console.log('Settings loaded:', { theme: savedTheme, language: savedLanguage, sidebarCollapsed, notifications, voiceEnabled });
  }

  function loadSettingsIntoModal() {
    const theme = localStorage.getItem('theme') || 'dark';
    const language = localStorage.getItem('language') || 'en';
    const notifications = localStorage.getItem('notifications') !== 'false';
    const voiceEnabled = localStorage.getItem('voiceEnabled') !== 'false';
    
    const themeSelect = document.getElementById('theme');
    const languageSelect = document.getElementById('language');
    const notificationsCheckbox = document.getElementById('notifications');
    const voiceCheckbox = document.getElementById('voice-enabled');
    
    if (themeSelect) themeSelect.value = theme;
    if (languageSelect) languageSelect.value = language;
    if (notificationsCheckbox) notificationsCheckbox.checked = notifications;
    if (voiceCheckbox) voiceCheckbox.checked = voiceEnabled;
  }

  function saveSettings() {
    const theme = document.getElementById('theme')?.value || 'dark';
    const language = document.getElementById('language')?.value || 'en';
    const notifications = document.getElementById('notifications')?.checked !== false;
    const voiceEnabled = document.getElementById('voice-enabled')?.checked !== false;
    
    // Save to localStorage immediately
    localStorage.setItem('theme', theme);
    localStorage.setItem('language', language);
    localStorage.setItem('notifications', notifications.toString());
    localStorage.setItem('voiceEnabled', voiceEnabled.toString());
    
    // Apply theme immediately with force reload
    applyTheme(theme);
    
    // Force theme to apply by updating body class
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    
    // Show save confirmation
    showSaveConfirmation();
    
    console.log('Settings saved:', { theme, language, notifications, voiceEnabled });
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
      // No need to set CSS variables since we have CSS classes
    } else {
      document.body.classList.remove('light-theme');
      // Reset to dark theme (default) - CSS variables will handle this
    }
  }

  function showSaveConfirmation() {
    const confirmation = document.createElement('div');
    confirmation.className = 'save-confirmation';
    confirmation.textContent = '✓ Settings saved successfully!';
    confirmation.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--success);
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(confirmation);
    
    setTimeout(() => {
      confirmation.remove();
    }, 2000);
  }

  document.querySelectorAll('.sidebar-item[data-msg]').forEach(function (el) {
    el.addEventListener('click', function () {
      const msg = el.getAttribute('data-msg');
      if (msg && sessionId) sendMessage(msg);
    });
  });
  document.querySelectorAll('.quick-btn').forEach(function (el) {
    el.addEventListener('click', function () {
      const msg = el.getAttribute('data-msg');
      if (msg && sessionId) sendMessage(msg);
    });
  });

  // Request microphone permission on page load
  function requestMicrophonePermission() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => {
          console.log('Microphone permission granted');
        })
        .catch((error) => {
          console.log('Microphone permission denied:', error);
        });
    }
  }

  // Request permission after user interaction
  document.addEventListener('click', function() {
    requestMicrophonePermission();
  }, { once: true });

  if (voiceBtn) {
    voiceBtn.addEventListener('click', function () {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        chatInput.placeholder = 'Voice input not supported in this browser. Try Chrome or Edge.';
        alert('Voice input is not supported in this browser. Please use Chrome, Edge, or Safari for voice input functionality.');
        return;
      }
      
      try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SpeechRecognition();
        
        // Configure recognition
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-IN';
        rec.maxAlternatives = 1;
        
        // Update UI state
        voiceBtn.classList.add('listening');
        voiceBtn.setAttribute('aria-label', 'Listening... Speak now');
        voiceBtn.innerHTML = '🔴';
        
        // Handle results
        rec.onresult = function (e) {
          const transcript = e.results[0][0].transcript;
          console.log('Voice result:', transcript);
          chatInput.value = transcript.trim();
          voiceBtn.classList.remove('listening');
          voiceBtn.setAttribute('aria-label', 'Voice input');
          voiceBtn.innerHTML = '🎤';
          
          // Auto-submit after voice input
          if (transcript.trim()) {
            setTimeout(() => {
              chatForm.dispatchEvent(new Event('submit'));
            }, 500);
          }
        };
        
        // Handle errors
        rec.onerror = function (e) {
          console.error('Speech recognition error:', e.error);
          voiceBtn.classList.remove('listening');
          voiceBtn.setAttribute('aria-label', 'Voice input');
          voiceBtn.innerHTML = '🎤';
          
          let errorMessage = 'Voice input failed';
          switch(e.error) {
            case 'no-speech':
              errorMessage = 'No speech detected. Please try again.';
              break;
            case 'audio-capture':
              errorMessage = 'Microphone not found or not accessible.';
              break;
            case 'not-allowed':
              errorMessage = 'Microphone permission denied. Please allow microphone access.';
              break;
            case 'network':
              errorMessage = 'Network error. Please check your connection.';
              break;
          }
          chatInput.placeholder = errorMessage;
          setTimeout(() => {
            chatInput.placeholder = 'Type your message...';
          }, 3000);
        };
        
        // Handle end of recognition
        rec.onend = function () {
          voiceBtn.classList.remove('listening');
          voiceBtn.setAttribute('aria-label', 'Voice input');
          voiceBtn.innerHTML = '🎤';
        };
        
        // Start recognition
        rec.start();
        
      } catch (error) {
        console.error('Voice recognition setup error:', error);
        alert('Voice input setup failed. Please check browser permissions.');
      }
    });
  }

  function sendQuickMessage(message) {
    chatInput.value = message;
    chatForm.dispatchEvent(new Event('submit'));
  }

  function formatBotResponse(data) {
    if (data.message) return data.message;

    if (data.type === 'dashboard' || data.type === 'summary') {
      let html = '<div class="dashboard-grid">';
      
      // Attendance Card
      html += '<div class="card" onclick="sendQuickMessage(\'Show attendance\')">';
      html += '<div class="card-icon">📊</div>';
      html += '<div class="card-content">';
      html += '<h3>Attendance</h3>';
      const attendance = data.overallAttendance || 88;
      html += `<div class="card-value ${attendance >= 75 ? 'success' : attendance >= 60 ? 'warning' : 'error'}">${attendance}%</div>`;
      html += '<p>Overall</p>';
      html += '</div></div>';
      
      // CGPA Card
      html += '<div class="card" onclick="sendQuickMessage(\'Show CGPA\')">';
      html += '<div class="card-icon">🎓</div>';
      html += '<div class="card-content">';
      html += '<h3>CGPA</h3>';
      const cgpa = data.currentCGPA || 8.5;
      html += `<div class="card-value info">${cgpa}</div>`;
      html += '<p>Current</p>';
      html += '</div></div>';
      
      // Backlogs Card
      html += '<div class="card" onclick="sendQuickMessage(\'Show backlogs\')">';
      html += '<div class="card-icon">⚠</div>';
      html += '<div class="card-content">';
      html += '<h3>Backlogs</h3>';
      const backlogs = data.backlogs || 0;
      html += `<div class="card-value ${backlogs === 0 ? 'success' : backlogs <= 2 ? 'warning' : 'error'}">${backlogs}</div>`;
      html += backlogs === 0 ? '<p>Clear</p>' : '<p>Active</p>';
      html += '</div></div>';
      
      // Fee Status Card
      html += '<div class="card" onclick="sendQuickMessage(\'Fee status\')">';
      html += '<div class="card-icon">💳</div>';
      html += '<div class="card-content">';
      html += '<h3>Fee Status</h3>';
      html += '<div class="card-value success">Paid</div>';
      html += '<p>No dues</p>';
      html += '</div></div>';
      
      // Upcoming Exams Card
      html += '<div class="card" onclick="sendQuickMessage(\'Upcoming exams\')">';
      html += '<div class="card-icon">📅</div>';
      html += '<div class="card-content">';
      html += '<h3>Exams</h3>';
      html += '<div class="card-value warning">Mar 20</div>';
      html += '<p>Mid Semester</p>';
      html += '</div></div>';
      
      html += '</div>';
      
      // Recent Notifications
      html += '<div class="notification-panel">';
      html += '<h4 style="margin-bottom: 1rem;">Recent Notifications</h4>';
      
      const notifications = [
        { icon: '📅', type: 'info', title: 'Mid exams start on March 20', message: 'Prepare for upcoming examinations', time: '2 days ago' },
        { icon: '📢', type: 'warning', title: 'Assignment deadline tomorrow', message: 'Submit DBMS assignment by EOD', time: '1 day ago' },
        { icon: '⚠', type: 'alert', title: 'Attendance below 75%', message: 'Mathematics attendance needs improvement', time: '3 days ago' },
        { icon: '💳', type: 'info', title: 'Fee payment due April 5', message: 'Pay next semester fees before deadline', time: '1 week ago' }
      ];
      
      notifications.forEach(notif => {
        html += `<div class="notification-item ${notif.type}">`;
        html += `<div class="notification-icon">${notif.icon}</div>`;
        html += '<div class="notification-content">';
        html += `<div class="notification-title">${notif.title}</div>`;
        html += `<div class="notification-message">${notif.message}</div>`;
        html += `<div class="notification-time">${notif.time}</div>`;
        html += '</div></div>';
      });
      
      html += '</div>';
      
      return html;
    }

    if (data.type === 'attendance') {
      let html = '<div class="card"><div class="card-icon">📊</div><div class="card-content"><h3>Overall Attendance</h3>';
      const attendance = data.overall && data.overall.length ? data.overall[0].overallPercentage : 82;
      html += `<div class="card-value ${attendance >= 75 ? 'success' : attendance >= 60 ? 'warning' : 'error'}">${attendance}%</div>`;
      html += '<div class="progress-bar"><div class="progress-fill ' + (attendance >= 75 ? 'success' : attendance >= 60 ? 'warning' : 'error') + '" style="width: ' + attendance + '%"></div></div>';
      html += '</div></div>';
      
      if (data.subjectWise && data.subjectWise.length) {
        html += '<h4 style="margin: 1rem 0 0.5rem 0; color: var(--text);">Subject-wise Attendance</h4>';
        data.subjectWise.forEach(s => {
          const percentage = s.percentage || 0;
          const status = percentage >= 75 ? 'good' : percentage >= 60 ? 'average' : 'poor';
          html += '<div class="subject-card">';
          html += '<div>';
          html += `<div class="subject-name">${s.subjectName}</div>`;
          html += '<div class="progress-bar" style="margin-top: 0.5rem;"><div class="progress-fill ' + (percentage >= 75 ? 'success' : percentage >= 60 ? 'warning' : 'error') + '" style="width: ' + percentage + '%"></div></div>';
          html += '</div>';
          html += '<div class="subject-attendance">';
          html += `<div class="attendance-percentage ${status}">${percentage}%</div>`;
          html += '</div>';
          html += '</div>';
        });
        
        // Add chart
        html += '<div class="chart-container"><div class="chart-title">Attendance Overview</div><canvas id="attendanceChart"></canvas></div>';
        setTimeout(() => {
          const ctx = document.getElementById('attendanceChart');
          if (ctx) {
            new Chart(ctx, {
              type: 'bar',
              data: {
                labels: data.subjectWise.map(s => s.subjectName),
                datasets: [{
                  label: 'Attendance %',
                  data: data.subjectWise.map(s => s.percentage),
                  backgroundColor: data.subjectWise.map(s => 
                    s.percentage >= 75 ? 'rgba(34, 197, 94, 0.5)' : 
                    s.percentage >= 60 ? 'rgba(234, 179, 8, 0.5)' : 
                    'rgba(239, 68, 68, 0.5)'
                  ),
                  borderColor: data.subjectWise.map(s => 
                    s.percentage >= 75 ? 'rgba(34, 197, 94, 1)' : 
                    s.percentage >= 60 ? 'rgba(234, 179, 8, 1)' : 
                    'rgba(239, 68, 68, 1)'
                  ),
                  borderWidth: 1
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: { beginAtZero: true, max: 100 }
                }
              }
            });
          }
        }, 100);
      }
      if (data.lowAttendanceAlert) html += `<p class="alert" style="color: var(--warning); margin-top: 1rem;">${data.lowAttendanceAlert}</p>`;
      return html;
    }

    if (data.type === 'academic_status') {
      let html = '<div class="card"><div class="card-icon">⚠</div><div class="card-content"><h3>Backlogs</h3><p>' + (data.backlogs != null ? data.backlogs : 0) + '</p></div></div>';
      html += '<div class="data-block"><h4>Academic Details</h4><ul>';
      html += `<li><span>Current CGPA</span><span>${data.currentCGPA != null ? data.currentCGPA : '–'}</span></li>`;
      if (data.repeatedSubjects && data.repeatedSubjects.length) {
        html += `<li><span>Repeated subjects</span><span>${data.repeatedSubjects.join(', ')}</span></li>`;
      }
      if (data.incompleteCourses && data.incompleteCourses.length) {
        html += `<li><span>Incomplete</span><span>${data.incompleteCourses.join(', ')}</span></li>`;
      }
      html += '</ul></div>';
      return html;
    }

    if (data.type === 'cgpa') {
      let html = '<div class="card"><div class="card-icon">🎓</div><div class="card-content"><h3>Current CGPA</h3>';
      const cgpa = data.currentCGPA || 8.1;
      html += `<div class="card-value info">${cgpa}</div>`;
      html += '<p>Overall Performance</p>';
      html += '</div></div>';
      
      if (data.semesterWise && data.semesterWise.length) {
        html += '<h4 style="margin: 1rem 0 0.5rem 0; color: var(--text);">Semester Performance</h4>';
        data.semesterWise.forEach(s => {
          html += '<div class="subject-card">';
          html += '<div>';
          html += `<div class="subject-name">${s.semester}</div>`;
          html += '<div class="progress-bar" style="margin-top: 0.5rem;"><div class="progress-fill info" style="width: ' + (s.sgpa * 10) + '%"></div></div>';
          html += '</div>';
          html += '<div class="subject-attendance">';
          html += `<div class="attendance-percentage good">SGPA: ${s.sgpa}</div>`;
          html += `<div class="card-value" style="font-size: 0.9rem; margin-left: 0.5rem;">CGPA: ${s.cgpa}</div>`;
          html += '</div>';
          html += '</div>';
        });
        
        // Add CGPA trend chart
        html += '<div class="chart-container"><div class="chart-title">CGPA Trend</div><canvas id="cgpaChart"></canvas></div>';
        setTimeout(() => {
          const ctx = document.getElementById('cgpaChart');
          if (ctx) {
            new Chart(ctx, {
              type: 'line',
              data: {
                labels: data.semesterWise.map(s => s.semester),
                datasets: [{
                  label: 'SGPA',
                  data: data.semesterWise.map(s => s.sgpa),
                  borderColor: 'rgba(99, 102, 241, 1)',
                  backgroundColor: 'rgba(99, 102, 241, 0.1)',
                  tension: 0.4
                }, {
                  label: 'CGPA',
                  data: data.semesterWise.map(s => s.cgpa),
                  borderColor: 'rgba(34, 197, 94, 1)',
                  backgroundColor: 'rgba(34, 197, 94, 0.1)',
                  tension: 0.4
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: { beginAtZero: false, min: 6, max: 10 }
                }
              }
            });
          }
        }, 100);
      }
      return html;
    }

    if (data.type === 'subject_marks' && data.marks && data.marks.length) {
      let html = '<div class="data-block"><h4>Subject Marks</h4><table class="table"><thead><tr><th>Subject</th><th>Semester</th><th>Marks</th></tr></thead><tbody>';
      data.marks.slice(0, 10).forEach(m => {
        html += `<tr><td>${m.subjectName}</td><td>${m.semester}</td><td>${m.marks}/${m.maxMarks || 100}</td></tr>`;
      });
      html += '</tbody></table></div>';
      return html;
    }

    if (data.type === 'notifications' && data.notifications && data.notifications.length) {
      let html = '<div class="notification-panel">';
      html += '<h4 style="margin-bottom: 1rem;">All Notifications</h4>';
      
      data.notifications.forEach(n => {
        const type = n.type === 'alert' ? 'alert' : n.type === 'completed' ? 'success' : n.type === 'warning' ? 'warning' : 'info';
        const icon = n.type === 'alert' ? '⚠' : n.type === 'completed' ? '✅' : n.type === 'warning' ? '⚠' : '📢';
        html += `<div class="notification-item ${type}">`;
        html += `<div class="notification-icon">${icon}</div>`;
        html += '<div class="notification-content">';
        html += `<div class="notification-title">${n.title}</div>`;
        if (n.message) html += `<div class="notification-message">${n.message}</div>`;
        if (n.dueDate) html += `<div class="notification-time">Due: ${new Date(n.dueDate).toLocaleDateString()}</div>`;
        html += '</div></div>';
      });
      
      html += '</div>';
      return html;
    }

    if (data.type === 'fee') {
      const pending = data.totalPending != null ? data.totalPending : 0;
      let html = '<div class="card"><div class="card-icon">💳</div><div class="card-content"><h3>Fee Status</h3><p>₹' + pending.toLocaleString('en-IN') + ' pending</p></div></div>';
      if (data.feeRecords && data.feeRecords.length) {
        html += '<div class="data-block"><h4>Fee Records</h4><table class="table"><thead><tr><th>Semester</th><th>Status</th><th>Pending</th></tr></thead><tbody>';
        data.feeRecords.slice(0, 5).forEach(f => {
          html += `<tr><td>${f.semester}</td><td>${f.status}</td><td>₹${(f.pendingAmount || 0).toLocaleString('en-IN')}</td></tr>`;
        });
        html += '</tbody></table></div>';
      }
      if (data.scholarshipStatus) html += '<p>Scholarship applied for this year.</p>';
      return html;
    }

    if (data.type === 'contacts' && data.contacts && data.contacts.length) {
      let html = 'Contacts:';
      html += '<div class="data-block"><ul>';
      data.contacts.slice(0, 8).forEach(c => {
        html += `<li><span>${c.name} (${c.role})</span><span>${c.phone || c.email || '–'}</span></li>`;
      });
      html += '</ul></div>';
      return html;
    }

    if (data.type === 'insights') {
      if (data.message) return data.message;
      let html = 'Performance insights:';
      if (data.strongSubjects && data.strongSubjects.length) {
        html += `<p><strong>Strong:</strong> ${data.strongSubjects.join(', ')}</p>`;
      }
      if (data.weakSubjects && data.weakSubjects.length) {
        html += `<p><strong>Need focus:</strong> ${data.weakSubjects.join(', ')}</p>`;
      }
      if (data.suggestion) html += `<p>${data.suggestion}</p>`;
      return html;
    }

    return data.message || 'No data to display.';
  }

  function appendMessage(isUser, content, isHtml) {
    const div = document.createElement('div');
    div.className = 'message ' + (isUser ? 'user' : 'bot');
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    if (isHtml) bubble.innerHTML = content;
    else bubble.textContent = content;
    
    // Add agent emoji for bot messages
    if (!isUser) {
      const agentBadge = document.createElement('div');
      agentBadge.className = 'agent-badge';
      agentBadge.textContent = '🤖';
      bubble.appendChild(agentBadge);
    }
    
    div.appendChild(bubble);
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async function sendMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed || !sessionId) return;
    appendMessage(true, trimmed);

    try {
      const res = await fetch(API + '/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Id': sessionId
        },
        body: JSON.stringify({ message: trimmed })
      });
      const data = await res.json();
      if (!res.ok) {
        appendMessage(false, data.message || 'Session expired. Please verify again.');
        return;
      }
      const reply = formatBotResponse(data);
      appendMessage(false, reply, true);
    } catch (err) {
      appendMessage(false, 'Unable to send message. Please try again.');
    }
  }

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text || !sessionId) return;
    chatInput.value = '';
    sendMessage(text);
  });
})();
