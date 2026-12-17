(function initBloodLinkApp() {
  const VALID_ROUTES = new Set([
    'home',
    'find',
    'register',
    'emergency',
    'compatibility',
    'stats',
    'about',
    'auth',
    'profile',
    'admin'
  ]);

  const COMPATIBILITY_DATA = {
    'O-': {
      receive: ['O-'],
      donate: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      fact: 'O- is the universal red blood cell donor, essential for trauma emergencies.'
    },
    'O+': {
      receive: ['O+', 'O-'],
      donate: ['O+', 'A+', 'B+', 'AB+'],
      fact: 'O+ is the most common blood type in India and can donate to all Rh-positive patients.'
    },
    'A-': {
      receive: ['A-', 'O-'],
      donate: ['A-', 'A+', 'AB-', 'AB+'],
      fact: 'A- red cells can safely help both A and AB blood group recipients.'
    },
    'A+': {
      receive: ['A+', 'A-', 'O+', 'O-'],
      donate: ['A+', 'AB+'],
      fact: 'A+ is one of the most frequently needed blood types in surgical centers.'
    },
    'B-': {
      receive: ['B-', 'O-'],
      donate: ['B-', 'B+', 'AB-', 'AB+'],
      fact: 'B- is relatively rare; maintaining a strong B- donor registry saves lives.'
    },
    'B+': {
      receive: ['B+', 'B-', 'O+', 'O-'],
      donate: ['B+', 'AB+'],
      fact: 'B+ is very common across India and vital for routine transfusions.'
    },
    'AB-': {
      receive: ['AB-', 'A-', 'B-', 'O-'],
      donate: ['AB-', 'AB+'],
      fact: 'AB- is the rarest blood group; AB- plasma is universally compatible.'
    },
    'AB+': {
      receive: ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
      donate: ['AB+'],
      fact: 'AB+ is the universal red cell recipient — compatible with every donor group.'
    }
  };

  const state = {
    user: null,
    donorProfile: null,
    findPage: 1,
    findCoords: null,
    donorsCache: [],
    selectedCompatGroup: 'O-',
    otpVerificationToken: null,
    deferredInstallPrompt: null,
    swWaitingWorker: null,
    latestStats: null
  };

  // DOM helpers (all dynamic text uses textContent to prevent XSS)
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = el('div', `toast toast-${type}`, message);
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  let modalConfirmHandler = null;
  function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    modalConfirmHandler = onConfirm;
    modal.hidden = false;
    document.getElementById('modal-confirm-btn').focus();
  }

  function closeConfirmModal() {
    const modal = document.getElementById('confirm-modal');
    modal.hidden = true;
    modalConfirmHandler = null;
  }

  // Theme management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem('bloodlink_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    document.getElementById('theme-toggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem('bloodlink_theme', next);
      applyTheme(next);
    });
  }

  // Auth navigation state
  function updateAuthUI() {
    const authItem = document.getElementById('nav-auth-item');
    const profileItem = document.getElementById('nav-profile-item');
    const adminItem = document.getElementById('nav-admin-item');
    const isLoggedIn = Boolean(state.user);

    authItem.hidden = isLoggedIn;
    profileItem.hidden = !isLoggedIn;
    adminItem.hidden = !(state.user && state.user.role === 'admin');

    // Register form adjustments
    const pwGroup = document.getElementById('reg-password-group');
    const alreadyBanner = document.getElementById('register-already-exists');
    const regForm = document.getElementById('register-donor-form');

    if (pwGroup) pwGroup.hidden = isLoggedIn;
    if (alreadyBanner && regForm) {
      const hasProfile = Boolean(state.donorProfile);
      alreadyBanner.hidden = !hasProfile;
      regForm.hidden = hasProfile;
    }

    if (isLoggedIn) {
      const nameInput = document.getElementById('reg-name');
      const phoneInput = document.getElementById('reg-phone');
      if (nameInput && !nameInput.value) nameInput.value = state.user.name || '';
      if (phoneInput && !phoneInput.value) phoneInput.value = state.user.phone || '';
    }
  }

  async function hydrateSession() {
    try {
      const res = await window.BloodApi.getMe();
      state.user = res.user;
      state.donorProfile = res.donor || null;
    } catch (_err) {
      state.user = null;
      state.donorProfile = null;
    }
    updateAuthUI();
  }

  // Routing
  function getRouteFromHash() {
    const raw = (window.location.hash || '#home').replace(/^#\/?/, '').split('?')[0].toLowerCase();
    return raw || 'home';
  }

  function navigateTo(route) {
    const sections = document.querySelectorAll('.page-section');
    const isValid = VALID_ROUTES.has(route);
    const targetRoute = isValid ? route : '404';

    sections.forEach((sec) => {
      sec.hidden = sec.getAttribute('data-route') !== targetRoute;
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-route') === targetRoute);
    });

    // Close mobile menu after navigation
    const nav = document.getElementById('primary-nav');
    const toggle = document.getElementById('menu-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    if (targetRoute === 'home') {
      loadStats();
    } else if (targetRoute === 'find') {
      loadDonors(true);
    } else if (targetRoute === 'stats') {
      loadStats(true);
    } else if (targetRoute === 'profile') {
      renderProfileSection();
    } else if (targetRoute === 'admin') {
      loadAdminPanel();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // Stats & Charts
  async function loadStats(drawChart = false) {
    try {
      const stats = await window.BloodApi.getStats();
      state.latestStats = stats;

      const setText = (id, val) => {
        const node = document.getElementById(id);
        if (node) node.textContent = String(val ?? 0);
      };

      setText('home-total-donors', stats.totalDonors);
      setText('home-available-donors', stats.availableDonors);
      setText('home-eligible-donors', stats.eligibleDonors);
      setText('home-open-requests', stats.openRequests);

      setText('stats-total', stats.totalDonors);
      setText('stats-available', stats.availableDonors);
      setText('stats-eligible', stats.eligibleDonors);
      setText('stats-verified', stats.verifiedDonors);

      if (drawChart || getRouteFromHash() === 'stats') {
        renderStatsCharts(stats);
      }
    } catch (_err) {
      // Non-fatal if offline
    }
  }

  function renderStatsCharts(stats) {
    const canvas = document.getElementById('blood-group-chart');
    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth || 560;
      const height = 280;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      const styles = getComputedStyle(document.documentElement);
      const textColor = styles.getPropertyValue('--text').trim() || '#18181b';
      const mutedColor = styles.getPropertyValue('--text-muted').trim() || '#52525b';
      const primaryColor = styles.getPropertyValue('--primary').trim() || '#c81e1e';
      const borderColor = styles.getPropertyValue('--border').trim() || '#e4e4e7';

      ctx.clearRect(0, 0, width, height);

      const groups = stats.bloodGroups || [];
      const maxVal = Math.max(1, ...groups.map((g) => g.count));
      const padLeft = 36;
      const padBottom = 34;
      const padTop = 24;
      const chartW = width - padLeft - 16;
      const chartH = height - padTop - padBottom;
      const slotW = chartW / Math.max(1, groups.length);
      const barW = Math.min(38, slotW * 0.6);

      ctx.strokeStyle = borderColor;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop + chartH);
      ctx.lineTo(width - 12, padTop + chartH);
      ctx.stroke();

      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';

      groups.forEach((item, idx) => {
        const barH = (item.count / maxVal) * (chartH - 10);
        const x = padLeft + idx * slotW + (slotW - barW) / 2;
        const y = padTop + chartH - barH;

        ctx.fillStyle = primaryColor;
        ctx.fillRect(x, y, barW, barH);

        ctx.fillStyle = textColor;
        ctx.fillText(String(item.count), x + barW / 2, y - 6);

        ctx.fillStyle = mutedColor;
        ctx.fillText(item.bloodGroup, x + barW / 2, padTop + chartH + 18);
      });
    }

    const citiesContainer = document.getElementById('top-cities-bars');
    if (citiesContainer) {
      citiesContainer.textContent = '';
      const cities = stats.topCities || [];
      if (cities.length === 0) {
        citiesContainer.appendChild(el('p', 'muted-note', 'No city data available yet.'));
        return;
      }
      const maxCityCount = Math.max(1, ...cities.map((c) => c.count));
      cities.forEach((item) => {
        const row = el('div', 'city-bar-row');
        const label = el('div', 'city-bar-label');
        label.appendChild(el('span', '', item.city));
        label.appendChild(el('span', '', `${item.count} donors`));

        const track = el('div', 'city-bar-track');
        const fill = el('div', 'city-bar-fill');
        fill.style.width = `${Math.round((item.count / maxCityCount) * 100)}%`;
        track.appendChild(fill);

        row.appendChild(label);
        row.appendChild(track);
        citiesContainer.appendChild(row);
      });
    }
  }

  // Donor Cards & Find Section
  function buildDonorCard(donor) {
    const card = el('article', 'donor-card');

    const top = el('div', 'donor-card-top');
    const info = el('div');
    info.appendChild(el('h3', 'donor-card-title', donor.name));
    const metaText = `${donor.city}, ${donor.state} • ${donor.age} yrs, ${donor.gender}`;
    info.appendChild(el('p', 'donor-meta', metaText));

    const badge = el('span', 'blood-badge', donor.bloodGroup);
    top.appendChild(info);
    top.appendChild(badge);
    card.appendChild(top);

    const badgesRow = el('div', 'donor-badges');
    if (donor.isVerified) {
      badgesRow.appendChild(el('span', 'badge badge-success', 'Verified'));
    }
    badgesRow.appendChild(
      el(
        'span',
        donor.isAvailable ? 'badge badge-success' : 'badge badge-neutral',
        donor.isAvailable ? 'Available' : 'Unavailable'
      )
    );
    badgesRow.appendChild(
      el(
        'span',
        donor.isEligible ? 'badge badge-success' : 'badge badge-warning',
        donor.isEligible
          ? 'Eligible (90d+)'
          : `Eligible in ${donor.daysUntilEligible}d`
      )
    );
    if (typeof donor.distanceKm === 'number') {
      badgesRow.appendChild(el('span', 'badge badge-neutral', `${donor.distanceKm} km away`));
    }
    card.appendChild(badgesRow);

    const contactRow = el('div', 'donor-contact-row');
    const phoneSpan = el('span', 'phone-display', donor.phone);
    contactRow.appendChild(phoneSpan);

    const renderActionLinks = (rawPhone) => {
      const existingActions = contactRow.querySelectorAll('.contact-action-link');
      existingActions.forEach((n) => n.remove());

      const callLink = el('a', 'btn btn-primary btn-sm contact-action-link', 'Call');
      callLink.href = `tel:+91${rawPhone}`;

      const waLink = el('a', 'btn btn-outline btn-sm contact-action-link', 'WhatsApp');
      const msg = `Hello ${donor.name}, I found your profile on BloodLink India and need ${donor.bloodGroup} blood in ${donor.city}. Are you available to help?`;
      waLink.href = `https://wa.me/91${rawPhone}?text=${encodeURIComponent(msg)}`;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';

      contactRow.appendChild(callLink);
      contactRow.appendChild(waLink);
    };

    if (!donor.phoneMasked) {
      renderActionLinks(donor.phone);
    } else {
      const revealBtn = el('button', 'btn btn-outline btn-sm', 'Show contact');
      revealBtn.type = 'button';
      revealBtn.addEventListener('click', async () => {
        revealBtn.disabled = true;
        revealBtn.textContent = 'Loading...';
        try {
          const data = await window.BloodApi.revealContact(donor.id);
          phoneSpan.textContent = data.phone;
          revealBtn.remove();
          renderActionLinks(data.phone);
        } catch (err) {
          revealBtn.disabled = false;
          revealBtn.textContent = 'Show contact';
          showToast(err.message, 'error');
        }
      });
      contactRow.appendChild(revealBtn);
    }

    card.appendChild(contactRow);
    return card;
  }

  async function loadDonors(reset = false) {
    if (reset) {
      state.findPage = 1;
      state.donorsCache = [];
    }

    const listEl = document.getElementById('donors-list');
    const skeletonEl = document.getElementById('donors-skeleton');
    const emptyEl = document.getElementById('donors-empty');
    const metaEl = document.getElementById('find-results-meta');
    const paginationEl = document.getElementById('donors-pagination');

    if (reset) {
      listEl.textContent = '';
      skeletonEl.hidden = false;
      emptyEl.hidden = true;
      paginationEl.hidden = true;
    }

    const bloodGroup = document.getElementById('filter-blood-group').value;
    const city = document.getElementById('filter-city').value.trim();
    const radiusKm = document.getElementById('filter-radius').value;
    const sort = document.getElementById('filter-sort').value;
    const available = document.getElementById('filter-available').checked ? 'true' : '';
    const eligible = document.getElementById('filter-eligible').checked ? 'true' : '';

    const params = {
      bloodGroup,
      city,
      available,
      eligible,
      sort,
      page: state.findPage,
      limit: 12
    };

    if (state.findCoords) {
      params.lat = state.findCoords.lat;
      params.lng = state.findCoords.lng;
      if (radiusKm) params.radiusKm = radiusKm;
    } else if (city) {
      const cityCoords = window.BloodGeo.findCityCoords(city);
      if (cityCoords && sort === 'nearest' && radiusKm) {
        params.lat = cityCoords.lat;
        params.lng = cityCoords.lng;
        params.radiusKm = radiusKm;
      }
    }

    try {
      const data = await window.BloodApi.listDonors(params);
      skeletonEl.hidden = true;

      const donors = data.donors || [];
      if (reset) {
        state.donorsCache = donors;
      } else {
        state.donorsCache = state.donorsCache.concat(donors);
      }

      if (state.donorsCache.length === 0) {
        emptyEl.hidden = false;
        metaEl.textContent = '0 donors found matching your filters.';
      } else {
        emptyEl.hidden = true;
        donors.forEach((donor) => {
          listEl.appendChild(buildDonorCard(donor));
        });
        const total = data.pagination ? data.pagination.total : state.donorsCache.length;
        metaEl.textContent = `Showing ${state.donorsCache.length} of ${total} matching donors`;
      }

      paginationEl.hidden = !(data.pagination && data.pagination.hasMore);
    } catch (err) {
      skeletonEl.hidden = true;
      emptyEl.hidden = state.donorsCache.length > 0;
      metaEl.textContent = err.message;
      showToast(err.message, 'error');
    }
  }

  // Emergency matching
  function renderEmergencyMatches(data) {
    const container = document.getElementById('emergency-results');
    container.textContent = '';

    const summary = el('div', 'notice-banner');
    summary.appendChild(
      el(
        'strong',
        '',
        `Request logged for ${data.request.patientName} (${data.request.bloodGroup}) at ${data.request.hospital}, ${data.request.city}. `
      )
    );
    summary.appendChild(
      el(
        'span',
        '',
        `Found ${data.compatibleCount} compatible donors within ${data.radiusKm} km (${data.exactCount} exact ${data.request.bloodGroup} matches).`
      )
    );

    const broadcastText = `URGENT BLOOD NEEDED: ${data.request.unitsNeeded} unit(s) of ${data.request.bloodGroup} blood for ${data.request.patientName} at ${data.request.hospital}, ${data.request.city}. Urgency: ${data.request.urgency.toUpperCase()}. Please contact ${data.request.contactNumber || ''}.`;
    const shareBtn = el('a', 'btn btn-outline btn-sm', 'Share on WhatsApp');
    shareBtn.href = `https://wa.me/?text=${encodeURIComponent(broadcastText)}`;
    shareBtn.target = '_blank';
    shareBtn.rel = 'noopener noreferrer';
    shareBtn.style.marginTop = '0.6rem';
    summary.appendChild(document.createElement('br'));
    summary.appendChild(shareBtn);
    container.appendChild(summary);

    if (!data.matches || data.matches.length === 0) {
      const empty = el('div', 'empty-state');
      empty.appendChild(el('h3', '', 'No nearby donors matched within this radius'));
      empty.appendChild(el('p', '', 'Try increasing the search radius to 100 km or 250 km, or share the WhatsApp alert above.'));
      container.appendChild(empty);
      return;
    }

    data.matches.forEach((m) => {
      const card = el('article', 'donor-card');
      const top = el('div', 'donor-card-top');
      const left = el('div');
      left.appendChild(el('h3', 'donor-card-title', m.name));
      left.appendChild(el('p', 'donor-meta', `${m.city}, ${m.state} • ${m.distanceKm} km away`));
      top.appendChild(left);
      top.appendChild(el('span', 'blood-badge', m.bloodGroup));
      card.appendChild(top);

      const badges = el('div', 'donor-badges');
      badges.appendChild(
        el('span', m.isExactMatch ? 'badge badge-danger' : 'badge badge-success', m.isExactMatch ? 'Exact Match' : 'Compatible Match')
      );
      if (m.isVerified) {
        badges.appendChild(el('span', 'badge badge-success', 'Verified'));
      }
      card.appendChild(badges);

      const actions = el('div', 'donor-contact-row');
      actions.appendChild(el('span', 'phone-display', m.phone));

      const callBtn = el('a', 'btn btn-emergency btn-sm', 'Call Now');
      callBtn.href = `tel:+91${m.phone}`;

      const waMsg = `URGENT: Need ${data.request.bloodGroup} blood at ${data.request.hospital}, ${data.request.city} for ${data.request.patientName}. Can you donate?`;
      const waBtn = el('a', 'btn btn-outline btn-sm', 'WhatsApp');
      waBtn.href = `https://wa.me/91${m.phone}?text=${encodeURIComponent(waMsg)}`;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';

      actions.appendChild(callBtn);
      actions.appendChild(waBtn);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  // Compatibility section
  function renderCompatibility(group) {
    state.selectedCompatGroup = group;
    document.querySelectorAll('.compat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-group') === group);
    });

    const info = COMPATIBILITY_DATA[group];
    const receiveList = document.getElementById('compat-receive-list');
    const donateList = document.getElementById('compat-donate-list');
    const factEl = document.getElementById('compat-fact');

    receiveList.textContent = '';
    donateList.textContent = '';

    info.receive.forEach((g) => receiveList.appendChild(el('span', 'blood-badge', g)));
    info.donate.forEach((g) => donateList.appendChild(el('span', 'blood-badge', g)));
    factEl.textContent = info.fact;
  }

  // Profile section
  function renderProfileSection() {
    const summaryEl = document.getElementById('profile-account-summary');
    const noDonorEl = document.getElementById('profile-no-donor');
    const formEl = document.getElementById('profile-edit-form');

    if (!state.user) {
      window.location.hash = '#auth';
      return;
    }

    summaryEl.textContent = `Signed in as ${state.user.name} (${state.user.phone}) • Role: ${state.user.role}`;

    if (!state.donorProfile) {
      noDonorEl.hidden = false;
      formEl.hidden = true;
      return;
    }

    noDonorEl.hidden = true;
    formEl.hidden = false;

    const d = state.donorProfile;
    document.getElementById('prof-name').value = d.name || '';
    document.getElementById('prof-phone').value = d.phone || '';
    document.getElementById('prof-age').value = d.age || '';
    document.getElementById('prof-gender').value = d.gender || 'Male';
    document.getElementById('prof-blood-group').value = d.bloodGroup || 'O+';
    document.getElementById('prof-city').value = d.city || '';
    document.getElementById('prof-last-donation').value = d.lastDonationDate
      ? new Date(d.lastDonationDate).toISOString().slice(0, 10)
      : '';
    document.getElementById('prof-available').checked = Boolean(d.isAvailable);
    document.getElementById('prof-hide-phone').checked = Boolean(d.hidePhone);

    const badgesEl = document.getElementById('profile-badges');
    badgesEl.textContent = '';
    badgesEl.appendChild(el('span', 'blood-badge', d.bloodGroup));
    badgesEl.appendChild(
      el('span', d.isVerified ? 'badge badge-success' : 'badge badge-neutral', d.isVerified ? 'Verified Donor' : 'Pending Verification')
    );
    const daysSince = d.lastDonationDate
      ? Math.floor((Date.now() - new Date(d.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;
    const isEligible = daysSince === null || daysSince >= 90;
    badgesEl.appendChild(
      el('span', isEligible ? 'badge badge-success' : 'badge badge-warning', isEligible ? 'Eligible to Donate' : `Eligible in ${90 - daysSince} days`)
    );
  }

  // Admin panel
  async function loadAdminPanel() {
    if (!state.user || state.user.role !== 'admin') {
      showToast('Admin privileges required.', 'error');
      window.location.hash = '#home';
      return;
    }

    const donorsPanel = document.getElementById('admin-panel-donors');
    const reqPanel = document.getElementById('admin-panel-requests');
    const msgPanel = document.getElementById('admin-panel-messages');

    donorsPanel.textContent = 'Loading donors...';
    reqPanel.textContent = 'Loading requests...';
    msgPanel.textContent = 'Loading messages...';

    try {
      const [donorsData, reqData, msgData] = await Promise.all([
        window.BloodApi.adminListDonors({ limit: 50 }),
        window.BloodApi.adminListRequests(),
        window.BloodApi.adminListMessages()
      ]);

      // Render Donors Table
      donorsPanel.textContent = '';
      const dWrap = el('div', 'admin-table-wrap');
      const dTable = el('table', 'admin-table');
      const dHead = el('thead');
      const dHeadRow = el('tr');
      ['Name', 'Group', 'City', 'Phone', 'Verified', 'Actions'].forEach((h) => dHeadRow.appendChild(el('th', '', h)));
      dHead.appendChild(dHeadRow);
      dTable.appendChild(dHead);

      const dBody = el('tbody');
      (donorsData.donors || []).forEach((donor) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', donor.name));
        tr.appendChild(el('td', '', donor.bloodGroup));
        tr.appendChild(el('td', '', donor.city));
        tr.appendChild(el('td', '', donor.phone));
        tr.appendChild(el('td', '', donor.isVerified ? 'Yes' : 'No'));

        const actTd = el('td');
        const verifyBtn = el('button', 'btn btn-outline btn-sm', donor.isVerified ? 'Unverify' : 'Verify');
        verifyBtn.type = 'button';
        verifyBtn.addEventListener('click', async () => {
          try {
            await window.BloodApi.adminVerifyDonor(donor.id, !donor.isVerified);
            showToast('Donor verification updated.', 'success');
            loadAdminPanel();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });

        const delBtn = el('button', 'btn btn-danger-outline btn-sm', 'Delete');
        delBtn.type = 'button';
        delBtn.style.marginLeft = '0.4rem';
        delBtn.addEventListener('click', () => {
          openConfirmModal('Delete Donor', `Remove ${donor.name} from the donor registry?`, async () => {
            try {
              await window.BloodApi.adminDeleteDonor(donor.id);
              showToast('Donor deleted.', 'success');
              loadAdminPanel();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });

        actTd.appendChild(verifyBtn);
        actTd.appendChild(delBtn);
        tr.appendChild(actTd);
        dBody.appendChild(tr);
      });
      dTable.appendChild(dBody);
      dWrap.appendChild(dTable);
      donorsPanel.appendChild(dWrap);

      // Render Requests Table
      reqPanel.textContent = '';
      const rWrap = el('div', 'admin-table-wrap');
      const rTable = el('table', 'admin-table');
      const rHead = el('thead');
      const rHeadRow = el('tr');
      ['Patient', 'Group', 'Hospital', 'City', 'Urgency', 'Status', 'Action'].forEach((h) => rHeadRow.appendChild(el('th', '', h)));
      rHead.appendChild(rHeadRow);
      rTable.appendChild(rHead);

      const rBody = el('tbody');
      (reqData.requests || []).forEach((reqItem) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', reqItem.patientName));
        tr.appendChild(el('td', '', reqItem.bloodGroup));
        tr.appendChild(el('td', '', reqItem.hospital));
        tr.appendChild(el('td', '', reqItem.city));
        tr.appendChild(el('td', '', reqItem.urgency));
        tr.appendChild(el('td', '', reqItem.status));

        const actTd = el('td');
        if (reqItem.status !== 'fulfilled') {
          const fulfillBtn = el('button', 'btn btn-outline btn-sm', 'Mark Fulfilled');
          fulfillBtn.type = 'button';
          fulfillBtn.addEventListener('click', async () => {
            try {
              await window.BloodApi.adminUpdateRequestStatus(reqItem._id, 'fulfilled');
              showToast('Request marked fulfilled.', 'success');
              loadAdminPanel();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
          actTd.appendChild(fulfillBtn);
        } else {
          actTd.textContent = 'Completed';
        }
        tr.appendChild(actTd);
        rBody.appendChild(tr);
      });
      rTable.appendChild(rBody);
      rWrap.appendChild(rTable);
      reqPanel.appendChild(rWrap);

      // Render Messages
      msgPanel.textContent = '';
      const mWrap = el('div', 'admin-table-wrap');
      const mTable = el('table', 'admin-table');
      const mHead = el('thead');
      const mHeadRow = el('tr');
      ['Name', 'Email', 'Message', 'Received'].forEach((h) => mHeadRow.appendChild(el('th', '', h)));
      mHead.appendChild(mHeadRow);
      mTable.appendChild(mHead);

      const mBody = el('tbody');
      (msgData.messages || []).forEach((msgItem) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', msgItem.name));
        tr.appendChild(el('td', '', msgItem.email));
        tr.appendChild(el('td', '', msgItem.message));
        tr.appendChild(el('td', '', new Date(msgItem.createdAt).toLocaleDateString()));
        mBody.appendChild(tr);
      });
      mTable.appendChild(mBody);
      mWrap.appendChild(mTable);
      msgPanel.appendChild(mWrap);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Service Worker & PWA install/offline
  function initPwa() {
    const offlineBanner = document.getElementById('offline-banner');
    const syncOnlineStatus = () => {
      if (offlineBanner) {
        offlineBanner.hidden = navigator.onLine;
      }
    };
    window.addEventListener('online', syncOnlineStatus);
    window.addEventListener('offline', syncOnlineStatus);
    syncOnlineStatus();

    const installBtn = document.getElementById('install-app-btn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
        state.deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          if (reg.waiting) {
            state.swWaitingWorker = reg.waiting;
            document.getElementById('sw-update-toast').hidden = false;
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                state.swWaitingWorker = newWorker;
                document.getElementById('sw-update-toast').hidden = false;
              }
            });
          });
        })
        .catch(() => {});

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    }

    const updateBtn = document.getElementById('sw-update-btn');
    if (updateBtn) {
      updateBtn.addEventListener('click', () => {
        if (state.swWaitingWorker) {
          state.swWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    }
  }

  // Event Listeners Wiring
  function bindEvents() {
    // Mobile menu
    const menuToggle = document.getElementById('menu-toggle');
    const primaryNav = document.getElementById('primary-nav');
    menuToggle.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    // FAQ accordion
    document.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        const panel = btn.nextElementSibling;
        if (panel) panel.hidden = expanded;
        const icon = btn.querySelector('.faq-icon');
        if (icon) icon.textContent = expanded ? '+' : '−';
      });
    });

    // Modal handlers
    document.getElementById('modal-cancel-btn').addEventListener('click', closeConfirmModal);
    document.getElementById('modal-confirm-btn').addEventListener('click', async () => {
      const fn = modalConfirmHandler;
      closeConfirmModal();
      if (typeof fn === 'function') await fn();
    });

    // Find donors filters
    document.getElementById('find-filters-form').addEventListener('submit', (e) => {
      e.preventDefault();
      loadDonors(true);
    });

    document.getElementById('filter-reset-btn').addEventListener('click', () => {
      document.getElementById('filter-blood-group').value = '';
      document.getElementById('filter-city').value = '';
      document.getElementById('filter-radius').value = '50';
      document.getElementById('filter-sort').value = 'recent';
      document.getElementById('filter-available').checked = true;
      document.getElementById('filter-eligible').checked = true;
      state.findCoords = null;
      document.getElementById('find-location-status').textContent = '';
      loadDonors(true);
    });

    document.getElementById('find-use-location-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('find-location-status');
      statusEl.textContent = 'Requesting GPS coordinates...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        state.findCoords = coords;
        document.getElementById('filter-sort').value = 'nearest';
        statusEl.textContent = `Using your live location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
        loadDonors(true);
      } catch (err) {
        statusEl.textContent = err.message;
        showToast(err.message, 'error');
      }
    });

    document.getElementById('load-more-donors-btn').addEventListener('click', () => {
      state.findPage += 1;
      loadDonors(false);
    });

    // Register Donor GPS
    document.getElementById('reg-use-gps-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('reg-gps-status');
      statusEl.textContent = 'Detecting location...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        document.getElementById('reg-lat').value = coords.lat;
        document.getElementById('reg-lng').value = coords.lng;
        statusEl.textContent = `GPS coordinates attached (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
      } catch (err) {
        statusEl.textContent = err.message;
      }
    });

    // Register Donor Submit
    const lastDonationInput = document.getElementById('reg-last-donation');
    const todayStr = new Date().toISOString().slice(0, 10);
    lastDonationInput.max = todayStr;
    document.getElementById('prof-last-donation').max = todayStr;

    document.getElementById('register-donor-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      document.querySelectorAll('#register-donor-form .field-error').forEach((n) => (n.textContent = ''));

      const name = document.getElementById('reg-name').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const password = document.getElementById('reg-password').value;
      const age = Number(document.getElementById('reg-age').value);
      const gender = document.getElementById('reg-gender').value;
      const bloodGroup = document.getElementById('reg-blood-group').value;
      const city = document.getElementById('reg-city').value.trim();
      const lastDonationDate = document.getElementById('reg-last-donation').value || null;
      const isAvailable = document.getElementById('reg-available').checked;
      const hidePhone = document.getElementById('reg-hide-phone').checked;
      const consent = document.getElementById('reg-consent').checked;

      let valid = true;
      if (name.length < 2) {
        document.getElementById('err-reg-name').textContent = 'Enter at least 2 characters.';
        valid = false;
      }
      if (!/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) {
        document.getElementById('err-reg-phone').textContent = 'Enter a valid 10-digit mobile number.';
        valid = false;
      }
      if (!state.user && password.length < 6) {
        document.getElementById('err-reg-password').textContent = 'Password must be at least 6 characters.';
        valid = false;
      }
      if (!Number.isFinite(age) || age < 18 || age > 65) {
        document.getElementById('err-reg-age').textContent = 'Age must be between 18 and 65.';
        valid = false;
      }
      if (!gender) {
        document.getElementById('err-reg-gender').textContent = 'Select your gender.';
        valid = false;
      }
      if (!bloodGroup) {
        document.getElementById('err-reg-blood-group').textContent = 'Select a blood group.';
        valid = false;
      }
      if (city.length < 2) {
        document.getElementById('err-reg-city').textContent = 'Enter your city.';
        valid = false;
      }
      if (lastDonationDate && new Date(lastDonationDate).getTime() > Date.now()) {
        document.getElementById('err-reg-last-donation').textContent = 'Date cannot be in the future.';
        valid = false;
      }
      if (!consent) {
        document.getElementById('err-reg-consent').textContent = 'Please accept the eligibility consent.';
        valid = false;
      }
      if (!valid) return;

      const submitBtn = document.getElementById('reg-submit-btn');
      submitBtn.disabled = true;

      try {
        if (!state.user) {
          const authRes = await window.BloodApi.register({ name, phone, password });
          state.user = authRes.user;
        }

        const payload = {
          name,
          phone,
          age,
          gender,
          bloodGroup,
          city,
          lastDonationDate,
          isAvailable,
          hidePhone
        };
        const lat = document.getElementById('reg-lat').value;
        const lng = document.getElementById('reg-lng').value;
        if (lat && lng) {
          payload.lat = Number(lat);
          payload.lng = Number(lng);
        }

        const donorRes = await window.BloodApi.createDonor(payload);
        state.donorProfile = donorRes.donor;
        updateAuthUI();
        showToast('Donor profile registered! Thank you for saving lives.', 'success');
        window.location.hash = '#profile';
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
      }
    });

    // Emergency GPS & submit
    document.getElementById('em-use-gps-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('em-gps-status');
      statusEl.textContent = 'Getting location...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        document.getElementById('em-lat').value = coords.lat;
        document.getElementById('em-lng').value = coords.lng;
        statusEl.textContent = `GPS coordinates attached (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
      } catch (err) {
        statusEl.textContent = err.message;
      }
    });

    document.getElementById('emergency-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        patientName: document.getElementById('em-patient').value.trim(),
        bloodGroup: document.getElementById('em-blood-group').value,
        hospital: document.getElementById('em-hospital').value.trim(),
        city: document.getElementById('em-city').value.trim(),
        contactNumber: document.getElementById('em-contact').value.trim(),
        unitsNeeded: Number(document.getElementById('em-units').value) || 1,
        urgency: document.getElementById('em-urgency').value,
        radiusKm: Number(document.getElementById('em-radius').value) || 50
      };
      const lat = document.getElementById('em-lat').value;
      const lng = document.getElementById('em-lng').value;
      if (lat && lng) {
        payload.lat = Number(lat);
        payload.lng = Number(lng);
      }

      try {
        const res = await window.BloodApi.createEmergencyRequest(payload);
        renderEmergencyMatches(res);
        showToast(`Matched ${res.compatibleCount} compatible donors nearby.`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Compatibility
    document.querySelectorAll('.compat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderCompatibility(btn.getAttribute('data-group'));
      });
    });

    document.getElementById('compat-find-btn').addEventListener('click', () => {
      const compatible = COMPATIBILITY_DATA[state.selectedCompatGroup].receive;
      // Default to exact or universal O- if selected
      document.getElementById('filter-blood-group').value = compatible[0] || '';
      window.location.hash = '#find';
    });

    // Stats refresh
    document.getElementById('refresh-stats-btn').addEventListener('click', () => loadStats(true));

    // About Contact Form
    document.getElementById('contact-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('contact-name').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        message: document.getElementById('contact-message').value.trim()
      };
      try {
        const res = await window.BloodApi.submitContact(payload);
        e.target.reset();
        showToast(res.message, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Auth Tabs & Forms
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabSignup.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabSignup.setAttribute('aria-selected', 'false');
      loginForm.hidden = false;
      signupForm.hidden = true;
    });

    tabSignup.addEventListener('click', () => {
      tabSignup.classList.add('active');
      tabLogin.classList.remove('active');
      tabSignup.setAttribute('aria-selected', 'true');
      tabLogin.setAttribute('aria-selected', 'false');
      signupForm.hidden = false;
      loginForm.hidden = true;
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await window.BloodApi.login({
          phone: document.getElementById('login-phone').value.trim(),
          password: document.getElementById('login-password').value
        });
        state.user = res.user;
        state.donorProfile = res.donor || null;
        updateAuthUI();
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        window.location.hash = res.user.role === 'admin' ? '#admin' : '#profile';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('send-otp-btn').addEventListener('click', async () => {
      const phone = document.getElementById('signup-phone').value.trim();
      try {
        const res = await window.BloodApi.sendOtp(phone);
        document.getElementById('otp-verify-group').hidden = false;
        document.getElementById('otp-status-msg').textContent = res.message;
        showToast('OTP sent! Check server console in dev mode.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('verify-otp-btn').addEventListener('click', async () => {
      const phone = document.getElementById('signup-phone').value.trim();
      const code = document.getElementById('signup-otp').value.trim();
      try {
        const res = await window.BloodApi.verifyOtp(phone, code);
        state.otpVerificationToken = res.verificationToken;
        document.getElementById('otp-status-msg').textContent = 'Phone verified!';
        showToast('Phone verified!', 'success');
      } catch (err) {
        document.getElementById('otp-status-msg').textContent = err.message;
        showToast(err.message, 'error');
      }
    });

    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await window.BloodApi.register({
          name: document.getElementById('signup-name').value.trim(),
          phone: document.getElementById('signup-phone').value.trim(),
          password: document.getElementById('signup-password').value,
          verificationToken: state.otpVerificationToken || undefined
        });
        state.user = res.user;
        state.donorProfile = null;
        state.otpVerificationToken = null;
        updateAuthUI();
        showToast('Account created! Complete your donor profile next.', 'success');
        window.location.hash = '#register';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Profile Update, Logout & Delete
    document.getElementById('logout-btn').addEventListener('click', async () => {
      try {
        await window.BloodApi.logout();
      } catch (_err) {
        // Clear local state regardless
      }
      state.user = null;
      state.donorProfile = null;
      updateAuthUI();
      showToast('Signed out.', 'info');
      window.location.hash = '#home';
    });

    document.getElementById('profile-edit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('prof-name').value.trim(),
        phone: document.getElementById('prof-phone').value.trim(),
        age: Number(document.getElementById('prof-age').value),
        gender: document.getElementById('prof-gender').value,
        bloodGroup: document.getElementById('prof-blood-group').value,
        city: document.getElementById('prof-city').value.trim(),
        lastDonationDate: document.getElementById('prof-last-donation').value || null,
        isAvailable: document.getElementById('prof-available').checked,
        hidePhone: document.getElementById('prof-hide-phone').checked
      };
      try {
        const res = await window.BloodApi.updateMyDonor(payload);
        state.donorProfile = res.donor;
        renderProfileSection();
        showToast('Donor profile updated.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('delete-profile-btn').addEventListener('click', () => {
      openConfirmModal(
        'Delete Donor Profile',
        'This will permanently remove your donor listing from BloodLink. Are you sure?',
        async () => {
          try {
            await window.BloodApi.deleteMyDonor();
            state.donorProfile = null;
            updateAuthUI();
            renderProfileSection();
            showToast('Donor profile deleted.', 'info');
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      );
    });

    // Admin Tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-admin-tab');
        document.querySelectorAll('[data-admin-tab]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        document.getElementById('admin-panel-donors').hidden = tab !== 'donors';
        document.getElementById('admin-panel-requests').hidden = tab !== 'requests';
        document.getElementById('admin-panel-messages').hidden = tab !== 'messages';
      });
    });

    document.getElementById('admin-refresh-btn').addEventListener('click', loadAdminPanel);

    window.addEventListener('hashchange', () => navigateTo(getRouteFromHash()));
  }

  async function bootstrap() {
    initTheme();
    window.BloodGeo.populateCityDatalist(document.getElementById('indian-cities-datalist'));
    renderCompatibility('O-');
    initPwa();
    bindEvents();
    await hydrateSession();
    navigateTo(getRouteFromHash());
  }

  bootstrap();
})();
