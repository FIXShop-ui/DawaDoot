// =====================
// DawaDoot App Logic
// =====================

const App = {
  state: {
    currentScreen: 'home',
    requestedMedicine: '',
    isEmergency: false,
    selectedHelper: null,
    handoverCode: '',
    user: {
      name: 'Guest User',
      role: 'Patient',
      helps: 0,
      points: 0,
      rewards: []
    },
    activeRequests: []
  },

  // Sample data
  pharmacies: [
    { id: 1, name: 'Sai Medical Hall', dist: '400 m', status: 'Open now · Verified stock', score: 48 },
    { id: 2, name: 'Itahari Pharma', dist: '1.2 km', status: 'Open now', score: 35 },
    { id: 3, name: 'Biratnagar Meds', dist: '2.1 km', status: 'Open till 9 PM', score: 29 }
  ],

  helpers: [
    { id: 1, name: 'Ram Bhandari', dist: '650 m', helps: 23, points: 230, badge: 'Gold Helper' },
    { id: 2, name: 'Sita Gurung', dist: '890 m', helps: 18, points: 180, badge: 'Silver Helper' },
    { id: 3, name: 'Krishna Thapa', dist: '1.1 km', helps: 15, points: 150, badge: 'Helper' },
    { id: 4, name: 'Maya Rai', dist: '1.4 km', helps: 12, points: 120, badge: 'Helper' },
    { id: 5, name: 'Bikash Karki', dist: '1.8 km', helps: 9, points: 90, badge: 'Helper' },
    { id: 6, name: 'Anita Shrestha', dist: '2.0 km', helps: 7, points: 70, badge: 'New Helper' },
    { id: 7, name: 'Deepak Limbu', dist: '2.3 km', helps: 5, points: 50, badge: 'New Helper' },
    { id: 8, name: 'Sunita Magar', dist: '2.5 km', helps: 4, points: 40, badge: 'New Helper' }
  ],

  donors: [
    { id: 1, name: 'Local Rotary Club', packs: 42, points: 420 },
    { id: 2, name: 'City Hospital CSR', packs: 28, points: 280 },
    { id: 3, name: 'Anonymous Donor', packs: 15, points: 150 },
    { id: 4, name: 'College Youth Club', packs: 11, points: 110 },
    { id: 5, name: 'Pharmacist Association', packs: 8, points: 80 }
  ],

  sampleRequests: [
    { id: 101, medicine: 'Daily heart tablet', distance: '720 m', time: '2 min ago', urgency: 'normal' },
    { id: 102, medicine: 'Blood pressure medicine', distance: '1.1 km', time: '8 min ago', urgency: 'normal' },
    { id: 103, medicine: 'Asthma inhaler', distance: '950 m', time: '15 min ago', urgency: 'normal' }
  ],

  init() {
    this.loadState();
    this.bindEvents();
    this.updateClock();
    this.renderLeaderboard('helpers');
    this.renderActiveRequests();
    this.updateProfileUI();
    setInterval(() => this.updateClock(), 30000);
  },

  loadState() {
    try {
      const saved = localStorage.getItem('dawadoot_user');
      if (saved) {
        this.state.user = JSON.parse(saved);
      }
      const reqs = localStorage.getItem('dawadoot_requests');
      if (reqs) {
        this.state.activeRequests = JSON.parse(reqs);
      } else {
        this.state.activeRequests = [...this.sampleRequests];
      }
    } catch (e) {
      console.warn('Could not load state', e);
    }
  },

  saveState() {
    localStorage.setItem('dawadoot_user', JSON.stringify(this.state.user));
    localStorage.setItem('dawadoot_requests', JSON.stringify(this.state.activeRequests));
  },

  updateThemeButton() {
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙';
  },

  updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('statusTime').textContent = `${h}:${m}`;
  },

  showToast(msg, duration = 2800) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
  },

  navigate(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById('screen-' + screenId);
    if (target) {
      target.classList.add('active');
      this.state.currentScreen = screenId;
    }

    // Update bottom nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.screen === screenId);
    });

    // Special screens not in bottom nav
    if (['sos', 'safety', 'matching', 'handover', 'ambulance', 'profile'].includes(screenId)) {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    }

    // Scroll to top
    document.getElementById('mainContent').scrollTop = 0;

    if (screenId === 'leaderboard') this.renderLeaderboard(this._currentLbTab || 'helpers');
    if (screenId === 'requests') this.renderActiveRequests();
    if (screenId === 'profile') this.updateProfileUI();
  },

  bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => this.navigate(btn.dataset.screen));
    });

    // Profile button
    document.getElementById('profileBtn').addEventListener('click', () => this.navigate('profile'));

    // Back buttons
    document.querySelectorAll('.back-btn').forEach(btn => {
      btn.addEventListener('click', () => this.navigate(btn.dataset.back));
    });

    // SOS
    document.getElementById('sosBtn').addEventListener('click', () => { this.state.isEmergency = false; this.navigate('sos'); });
    document.getElementById('ambulanceBtn').addEventListener('click', () => { this.state.isEmergency = true; this.navigate('ambulance'); });

    // Theme preference (saved on this device)
    const savedTheme = localStorage.getItem('dawadoot_theme') || 'light';
    document.documentElement.dataset.theme = savedTheme;
    this.updateThemeButton();
    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('dawadoot_theme', next);
      this.updateThemeButton();
    });
    document.getElementById('ambulanceFromMatch')?.addEventListener('click', () => this.navigate('ambulance'));

    // Medicine selection
    document.querySelectorAll('.med-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const med = btn.dataset.med;
        if (med === 'Other') {
          document.getElementById('customMedWrap').classList.remove('hidden');
        } else {
          this.state.requestedMedicine = med;
          this.navigate('safety');
        }
      });
    });

    document.getElementById('useCustomMed').addEventListener('click', () => {
      const val = document.getElementById('customMedInput').value.trim();
      if (!val) {
        this.showToast('Please type a medicine name');
        return;
      }
      this.state.requestedMedicine = val;
      this.navigate('safety');
    });

    // Safety check
    document.querySelectorAll('.safety-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.state.isEmergency = btn.dataset.emergency === 'true';
        if (this.state.isEmergency) {
          this.navigate('ambulance');
          this.showToast('Emergency detected — connecting to ambulance');
        } else {
          this.startMatching();
        }
      });
    });

    // Accept pharmacy / helper
    document.querySelectorAll('.accept-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        this.generateHandover(type);
      });
    });

    // Handover actions
    document.getElementById('getDirections').addEventListener('click', () => {
      this.showToast('Opening map directions (demo)');
    });

    document.getElementById('markReceived').addEventListener('click', () => {
      document.querySelector('.handover-card').classList.add('hidden');
      document.getElementById('receivedSuccess').classList.remove('hidden');
      // Award points to the "helper" side if user is helper
      this.state.user.points += 10;
      this.saveState();
      this.showToast('Thank you! Request completed.');
    });

    document.getElementById('goHomeAfter').addEventListener('click', () => {
      document.querySelector('.handover-card').classList.remove('hidden');
      document.getElementById('receivedSuccess').classList.add('hidden');
      this.navigate('home');
    });

    // Ambulance confirm
    document.getElementById('confirmAmbulance').addEventListener('click', () => {
      this.showToast('Ambulance request sent · Family alerted (demo)');
      setTimeout(() => this.navigate('home'), 2000);
    });

    // Leaderboard tabs
    document.querySelectorAll('.leaderboard-tabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.leaderboard-tabs .tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this._currentLbTab = tab.dataset.tab;
        this.renderLeaderboard(tab.dataset.tab);
      });
    });

    // Helper signup
    document.getElementById('helperForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('helperNameInput').value.trim();
      const phone = document.getElementById('helperPhone').value.trim();
      if (!name || !phone) return;

      this.state.user.name = name;
      this.state.user.role = 'Helper';
      this.state.user.helps = this.state.user.helps || 0;
      this.state.user.points = this.state.user.points || 0;
      this.saveState();
      this.updateProfileUI();

      document.getElementById('helperForm').classList.add('hidden');
      document.getElementById('helperSuccess').classList.remove('hidden');
      this.showToast('Welcome, Helper! You are now in the network.');
    });

    // Donate medicine
    document.getElementById('donateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('donateMedName').value.trim();
      const qty = document.getElementById('donateQty').value;
      if (!name) return;

      // Simulate adding to bank
      const packsEl = document.getElementById('bankPacks');
      let packs = parseInt(packsEl.textContent) || 142;
      packs += parseInt(qty) || 1;
      packsEl.textContent = packs;

      this.state.user.points += 15;
      this.state.user.rewards = this.state.user.rewards || [];
      this.state.user.rewards.push(`Donated ${qty}× ${name}`);
      this.saveState();
      this.updateProfileUI();

      this.showToast(`Thank you! ${qty} pack(s) of ${name} recorded for Medicine Bank.`);
      document.getElementById('donateForm').reset();
    });

    // Money donate buttons
    document.querySelectorAll('.amount-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const amount = btn.dataset.amount;
        this.state.user.points += Math.floor(amount / 20);
        this.saveState();
        this.updateProfileUI();
        this.showToast(`Thank you for intending to donate Rs ${amount} (demo — would open eSewa/Khalti)`);
      });
    });

    // Reset
    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('dawadoot_user');
      localStorage.removeItem('dawadoot_requests');
      this.state.user = { name: 'Guest User', role: 'Patient', helps: 0, points: 0, rewards: [] };
      this.state.activeRequests = [...this.sampleRequests];
      this.updateProfileUI();
      this.renderActiveRequests();
      this.showToast('Demo data reset');
      this.navigate('home');
    });
  },

  startMatching() {
    this.navigate('matching');
    document.getElementById('requestedMed').textContent = this.state.requestedMedicine;
    document.getElementById('matchLoader').classList.remove('hidden');
    document.getElementById('matchResults').classList.add('hidden');
    document.getElementById('matchingTitle').textContent = 'Finding help nearby…';

    // Simulate matching delay
    setTimeout(() => {
      document.getElementById('matchLoader').classList.add('hidden');
      document.getElementById('matchResults').classList.remove('hidden');
      document.getElementById('matchingTitle').textContent = 'Help found nearby';

      // Pick random-ish pharmacy & helper
      const pharm = this.pharmacies[0];
      const helper = this.helpers[Math.floor(Math.random() * 3)];

      document.getElementById('pharmName').textContent = pharm.name;
      document.getElementById('pharmDist').textContent = pharm.dist;
      document.getElementById('pharmStatus').textContent = pharm.status;

      document.getElementById('helperName').textContent = helper.name;
      document.getElementById('helperDist').textContent = helper.dist;
    }, 1800);
  },

  generateHandover(type) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    this.state.handoverCode = code;

    const isPharmacy = type === 'pharmacy';
    document.getElementById('handoverFrom').textContent = isPharmacy
      ? document.getElementById('pharmName').textContent
      : document.getElementById('helperName').textContent;
    document.getElementById('handoverDist').textContent = isPharmacy
      ? document.getElementById('pharmDist').textContent + ' · Open now'
      : document.getElementById('helperDist').textContent + ' · Community helper';
    document.getElementById('handoverCode').textContent = code;

    // Also create an active request entry (for demo)
    this.state.activeRequests.unshift({
      id: Date.now(),
      medicine: this.state.requestedMedicine,
      distance: isPharmacy ? document.getElementById('pharmDist').textContent : document.getElementById('helperDist').textContent,
      time: 'Just now',
      urgency: 'normal',
      status: 'accepted'
    });
    this.saveState();

    this.navigate('handover');
    this.showToast('Request sent · Handover code generated');
  },

  renderLeaderboard(tab = 'helpers') {
    const list = document.getElementById('leaderboardList');
    list.innerHTML = '';

    let data = [];
    if (tab === 'helpers') {
      data = [...this.helpers].sort((a, b) => b.points - a.points);
      // Inject current user if they are a helper
      if (this.state.user.role === 'Helper' && this.state.user.points > 0) {
        data.push({
          name: this.state.user.name + ' (You)',
          points: this.state.user.points,
          helps: this.state.user.helps,
          badge: 'You'
        });
        data.sort((a, b) => b.points - a.points);
      }
    } else if (tab === 'pharmacies') {
      data = [...this.pharmacies].sort((a, b) => b.score - a.score).map(p => ({
        name: p.name,
        points: p.score,
        helps: Math.floor(p.score / 3),
        badge: 'Pharmacy'
      }));
    } else {
      data = this.donors.map(d => ({
        name: d.name,
        points: d.points,
        helps: d.packs,
        badge: 'Donor'
      }));
    }

    data.forEach((item, idx) => {
      const rank = idx + 1;
      const el = document.createElement('div');
      el.className = 'lb-item' + (rank <= 3 ? ` top${rank}` : '');
      el.innerHTML = `
        <div class="lb-rank">${rank}</div>
        <div class="lb-info">
          <h4>${item.name}</h4>
          <p>${item.helps || 0} ${tab === 'donors' ? 'packs donated' : 'helps'} · ${item.badge || ''}</p>
        </div>
        <div class="lb-score">${item.points}</div>
      `;
      list.appendChild(el);
    });
  },

  renderActiveRequests() {
    const list = document.getElementById('activeRequestsList');
    const note = document.getElementById('noRequestsNote');
    list.innerHTML = '';

    if (!this.state.activeRequests.length) {
      note.classList.remove('hidden');
      return;
    }
    note.classList.add('hidden');

    this.state.activeRequests.forEach(req => {
      const el = document.createElement('div');
      el.className = 'request-card';
      el.innerHTML = `
        <h4>${req.medicine}</h4>
        <p>${req.distance} away · ${req.time}</p>
        <button class="accept-help-btn" data-id="${req.id}">I can help</button>
      `;
      list.appendChild(el);
    });

    // Bind help buttons
    list.querySelectorAll('.accept-help-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        this.state.activeRequests = this.state.activeRequests.filter(r => r.id !== id);
        this.state.user.helps = (this.state.user.helps || 0) + 1;
        this.state.user.points = (this.state.user.points || 0) + 25;
        this.state.user.role = 'Helper';

        // Check for rewards
        this.checkRewards();

        this.saveState();
        this.updateProfileUI();
        this.renderActiveRequests();
        this.showToast('+25 points! You accepted a help request. Handover code will be shared.');
      });
    });
  },

  checkRewards() {
    const helps = this.state.user.helps || 0;
    const rewards = this.state.user.rewards || [];

    if (helps >= 5 && !rewards.includes('Helper Badge')) {
      rewards.push('Helper Badge');
      this.showToast('🎉 New reward unlocked: Helper Badge!');
    }
    if (helps >= 10 && !rewards.includes('Priority Matching')) {
      rewards.push('Priority Matching');
      this.showToast('🎉 New reward: Priority Matching unlocked!');
    }
    if (helps >= 15 && !rewards.includes('1-month Insurance Candidate')) {
      rewards.push('1-month Insurance Candidate (Top-3 monthly)');
      this.showToast('🎉 You are now eligible for monthly insurance reward!');
    }
    this.state.user.rewards = rewards;
  },

  updateProfileUI() {
    const u = this.state.user;
    document.getElementById('profileName').textContent = u.name;
    document.getElementById('profileRole').textContent = u.role;
    document.getElementById('avatarInitial').textContent = (u.name || 'P')[0].toUpperCase();
    document.getElementById('profileAvatar').textContent = (u.name || 'P')[0].toUpperCase();

    document.getElementById('helpCount').textContent = u.helps || 0;
    document.getElementById('points').textContent = u.points || 0;

    // Simple rank estimate
    const rank = u.points > 200 ? '#1–3' : u.points > 100 ? 'Top 10' : u.points > 0 ? 'Rising' : '—';
    document.getElementById('rank').textContent = rank;

    const rewardList = document.getElementById('rewardList');
    if (u.rewards && u.rewards.length) {
      rewardList.innerHTML = u.rewards.map(r => `<li>🏅 ${r}</li>`).join('');
    } else {
      rewardList.innerHTML = '<li>No rewards yet — help someone to start earning!</li>';
    }
  }
};

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
