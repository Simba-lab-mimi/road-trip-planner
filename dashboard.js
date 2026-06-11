// ============================================================
// ROAD TRIP INTELLIGENCE DASHBOARD — dashboard.js
// ============================================================

// ── State ──────────────────────────────────────────────────
const state = {
    travelStyle: 'scenic',
    budget:      'medium',
    natureCity:  70,
    driving:     5,
    interests:   ['hiking', 'photography', 'parks'],
};

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    setupPillGroups();
    setupInterestTags();
    setupSlider();
    animateCounters();
    animateRings();
    renderWhyRoute();
    initCharts();
    renderSavedTrips();
    setupSaveButton();
});

// ── Pill groups (single-select) ────────────────────────────
function setupPillGroups() {
    setupPillGroup('travelStyleGroup', v => { state.travelStyle = v; onProfileChange(); });
    setupPillGroup('budgetGroup',      v => { state.budget = v;      onProfileChange(); });
    setupPillGroup('drivingGroup',     v => { state.driving = parseInt(v); onProfileChange(); });
}

function setupPillGroup(id, onChange) {
    const group = document.getElementById(id);
    if (!group) return;
    group.querySelectorAll('.db-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            group.querySelectorAll('.db-pill').forEach(b => b.classList.remove('db-pill--active'));
            btn.classList.add('db-pill--active');
            onChange(btn.dataset.value);
        });
    });
}

// ── Interest tags (multi-select) ──────────────────────────
function setupInterestTags() {
    document.querySelectorAll('#interestsGroup .db-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            tag.classList.toggle('db-tag--active');
            const val = tag.dataset.value;
            if (state.interests.includes(val)) {
                state.interests = state.interests.filter(i => i !== val);
            } else {
                state.interests.push(val);
            }
            onProfileChange();
        });
    });
}

// ── Nature / City slider ───────────────────────────────────
function setupSlider() {
    const slider  = document.getElementById('natureCitySlider');
    const valTxt  = document.getElementById('sliderValueText');
    const valNum  = document.getElementById('sliderValue');
    if (!slider) return;

    const update = () => {
        const v = parseInt(slider.value);
        state.natureCity = v;
        valNum.textContent = v;
        if (v >= 75)       valTxt.textContent = 'Strong Nature';
        else if (v >= 50)  valTxt.textContent = 'Mostly Nature';
        else if (v === 50) valTxt.textContent = 'Balanced';
        else if (v >= 25)  valTxt.textContent = 'Mostly City';
        else               valTxt.textContent = 'Urban Focus';

        // Tint the track
        slider.style.background = `linear-gradient(to right, #ff6b35 0%, #ffa500 ${v}%, rgba(255,255,255,0.1) ${v}%, rgba(255,255,255,0.1) 100%)`;
        onProfileChange();
    };

    slider.addEventListener('input', update);
    update();
}

// ── Profile change handler ─────────────────────────────────
function onProfileChange() {
    updateProfileSummary();
    renderWhyRoute();
    updateCharts();
}

// ── Profile Summary Card ───────────────────────────────────
const TRAVELER_TYPES = {
    scenic_high:    'Scenic Soul',
    scenic_medium:  'Nature Explorer',
    scenic_low:     'Budget Wanderer',
    adventure_high: 'Thrill Seeker',
    adventure_medium:'Wild Adventurer',
    adventure_low:  'Budget Explorer',
    fastest_high:   'Efficient Traveler',
    fastest_medium: 'Road Rusher',
    fastest_low:    'Speed Demon',
    luxury_high:    'Grand Tourer',
    luxury_medium:  'Premium Cruiser',
    luxury_low:     'Luxury Lite',
};

const ROUTE_STYLES = {
    scenic:    'Scenic Slow Drive',
    fastest:   'Highway Express',
    adventure: 'Off-the-Beaten-Path',
    luxury:    'Premium Route',
};

function updateProfileSummary() {
    const key = `${state.travelStyle}_${state.budget}`;
    document.getElementById('travelerType').textContent = TRAVELER_TYPES[key] || 'Versatile Traveler';
    document.getElementById('recommendedStyle').textContent = ROUTE_STYLES[state.travelStyle] || 'Custom Route';

    const interests = state.interests;
    const LABELS = { hiking:'Hiking', food:'Food', photography:'Photography', history:'History', parks:'Parks', towns:'Small Towns' };
    const topStr = interests.slice(0, 3).map(i => LABELS[i] || i).join(', ') || 'None selected';
    document.getElementById('topInterests').textContent = topStr;

    // Match score based on selection richness
    let score = 60;
    score += Math.min(interests.length * 5, 20);
    score += state.naturalStyleBonus();
    score = Math.min(score, 99);
    document.getElementById('matchBarFill').style.width = score + '%';
    document.getElementById('matchPct').textContent = score + '%';
}

// Extend state with a helper
state.naturalStyleBonus = function () {
    if (this.travelStyle === 'scenic' && this.natureCity >= 60) return 12;
    if (this.travelStyle === 'adventure') return 8;
    if (this.travelStyle === 'luxury' && this.budget === 'high') return 10;
    return 4;
};

// ── Animated counters ──────────────────────────────────────
function animateCounters() {
    document.querySelectorAll('.db-metric-card').forEach(card => {
        const counter = card.querySelector('.db-counter');
        if (!counter) return;
        const target = parseInt(card.dataset.target);
        const duration = 1400;
        const start = performance.now();

        const tick = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(eased * target).toLocaleString();
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}

// ── SVG ring animations ────────────────────────────────────
function animateRings() {
    const CIRC = 2 * Math.PI * 26; // r=26
    document.querySelectorAll('.db-ring-fill').forEach(ring => {
        const score = parseInt(ring.dataset.score);
        const target = (score / 100) * CIRC;
        setTimeout(() => {
            ring.style.strokeDasharray = `${target} ${CIRC}`;
        }, 300);
    });
}

// ── "Why This Route?" dynamic copy ────────────────────────
const WHY_TEMPLATES = {
    scenic: {
        base: "This route is recommended because your profile signals a deep love for scenic landscapes and immersive natural experiences. The path prioritizes breathtaking vistas over speed, threading through national parks and scenic byways tailored to your eye.",
        nature_high: "With your strong Nature preference, the route detours through protected wilderness areas, keeping highways to a minimum and maximizing time spent in wide-open spaces.",
        nature_low: "While you lean scenic, your City preference means the route blends iconic natural stops with vibrant urban rest points — the best of both worlds.",
    },
    adventure: {
        base: "Your Adventure profile unlocks routes most travelers never see. Expect unpaved detours, lesser-known canyon trails, and sunrise stops at elevation — built for those who chase the extraordinary.",
        nature_high: "Combined with your Nature affinity, this route dives deep into backcountry terrain and keeps you far from interstate monotony.",
        nature_low: "Your urban edge shapes adventure stops that blend outdoor thrills with city culture — think river-town white water followed by a craft brewery.",
    },
    fastest: {
        base: "Efficiency is your language. This route is optimized for maximum mileage per day with strategic rest stops that don't compromise your timeline.",
        nature_high: "Even on an efficient route, your Nature preference earns you one scenic detour — a national park pit-stop that adds only 40 minutes but a lifetime of memory.",
        nature_low: "Fully optimized for urban waypoints: each stop is a city with fast food, fuel, and easy ramp access. You'll arrive refreshed and on schedule.",
    },
    luxury: {
        base: "The Premium Route elevates every mile. Curated stops at boutique hotels, Michelin-noted restaurants, and private scenic overlooks — this is road tripping redefined.",
        nature_high: "Your Nature affinity means luxury meets wilderness: glamping sites, heated tent lodges, and private canyon access are woven into the itinerary.",
        nature_low: "Urban luxury dominates: rooftop bars, gallery districts, and valet-friendly city stays make this the city grand tour.",
    },
};

function renderWhyRoute() {
    const tmpl = WHY_TEMPLATES[state.travelStyle] || WHY_TEMPLATES.scenic;
    const natureVariant = state.natureCity >= 55 ? 'nature_high' : 'nature_low';
    const text = `${tmpl.base} ${tmpl[natureVariant]}`;

    const el = document.getElementById('whyRouteText');
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

    setTimeout(() => {
        el.textContent = text;
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
    }, 80);

    // Tags
    const TAGS_MAP = {
        scenic:    ['Scenic Byways', 'National Parks', 'Low Traffic'],
        adventure: ['Off-Road Capable', 'Wild Stops', 'Elevation Gains'],
        fastest:   ['Highway Optimized', 'Min. Detours', 'ETA Accuracy'],
        luxury:    ['Curated Stays', 'Fine Dining', 'Private Access'],
    };
    const interestTags = state.interests.slice(0, 2).map(i =>
        ({ hiking:'Hiking Trails', food:'Local Cuisine', photography:'Golden Hour Spots',
           history:'Historic Landmarks', parks:'Park Access', towns:'Off-grid Towns' }[i] || i)
    );
    const allTags = [...(TAGS_MAP[state.travelStyle] || []), ...interestTags];

    const container = document.getElementById('whyTags');
    container.innerHTML = allTags.map(t => `<span class="db-why-tag">${t}</span>`).join('');
}

// ── Charts ─────────────────────────────────────────────────
let radarChart, barChart, doughnutChart;

const CHART_COLORS = {
    orange:     'rgba(255, 107, 53, 0.85)',
    orangeLight:'rgba(255, 107, 53, 0.15)',
    amber:      'rgba(255, 165, 0, 0.85)',
    blue:       'rgba(74, 158, 255, 0.85)',
    green:      'rgba(82, 210, 115, 0.85)',
    purple:     'rgba(192, 132, 252, 0.85)',
    teal:       'rgba(45, 212, 191, 0.85)',
    rose:       'rgba(251, 113, 133, 0.85)',
    gridLine:   'rgba(255, 255, 255, 0.06)',
    tick:       'rgba(255, 255, 255, 0.35)',
};

const CHART_DEFAULTS = {
    font: { family: "'Segoe UI', Tahoma, sans-serif", size: 11 },
    color: CHART_COLORS.tick,
};

function initCharts() {
    Chart.defaults.color = CHART_DEFAULTS.color;
    Chart.defaults.font  = CHART_DEFAULTS.font;

    initRadar();
    initBar();
    initDoughnut();
}

function getRadarData() {
    const s = state;
    const nature = s.natureCity / 100;
    return {
        Nature:      Math.round(nature * 100),
        Adventure:   s.travelStyle === 'adventure' ? 90 : s.travelStyle === 'scenic' ? 65 : 40,
        Comfort:     s.travelStyle === 'luxury' ? 95 : s.budget === 'high' ? 80 : 60,
        Efficiency:  s.travelStyle === 'fastest' ? 95 : s.driving === 8 ? 75 : 50,
        Budget:      s.budget === 'low' ? 90 : s.budget === 'medium' ? 65 : 30,
        Exploration: s.interests.length * 14 + 10,
    };
}

function initRadar() {
    const data = getRadarData();
    radarChart = new Chart(document.getElementById('radarChart'), {
        type: 'radar',
        data: {
            labels: Object.keys(data),
            datasets: [{
                label: 'Your Profile',
                data: Object.values(data),
                backgroundColor: CHART_COLORS.orangeLight,
                borderColor: CHART_COLORS.orange,
                borderWidth: 2,
                pointBackgroundColor: CHART_COLORS.orange,
                pointBorderColor: '#0a0a0a',
                pointBorderWidth: 2,
                pointRadius: 4,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 1000, easing: 'easeOutCubic' },
            plugins: { legend: { display: false } },
            scales: {
                r: {
                    min: 0, max: 100,
                    ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 9 } },
                    grid: { color: CHART_COLORS.gridLine },
                    angleLines: { color: CHART_COLORS.gridLine },
                    pointLabels: { font: { size: 11, weight: '600' }, color: CHART_COLORS.tick },
                },
            },
        },
    });
}

function initBar() {
    barChart = new Chart(document.getElementById('barChart'), {
        type: 'bar',
        data: {
            labels: ['Scenic', 'Efficiency', 'Adventure', 'Comfort'],
            datasets: [{
                label: 'Score',
                data: [91, 58, 84, 72],
                backgroundColor: [
                    CHART_COLORS.orange,
                    CHART_COLORS.blue,
                    CHART_COLORS.green,
                    CHART_COLORS.purple,
                ],
                borderRadius: 6,
                borderSkipped: false,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 900, easing: 'easeOutCubic' },
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: { font: { size: 11, weight: '600' } },
                },
                y: {
                    min: 0, max: 100,
                    grid: { color: CHART_COLORS.gridLine },
                    border: { display: false },
                    ticks: { stepSize: 25, font: { size: 10 } },
                },
            },
        },
    });
}

function initDoughnut() {
    doughnutChart = new Chart(document.getElementById('doughnutChart'), {
        type: 'doughnut',
        data: {
            labels: ['Fuel', 'Lodging', 'Food', 'Activities'],
            datasets: [{
                data: [22, 38, 24, 16],
                backgroundColor: [
                    CHART_COLORS.orange,
                    CHART_COLORS.blue,
                    CHART_COLORS.green,
                    CHART_COLORS.amber,
                ],
                borderColor: 'rgba(10,10,10,0.8)',
                borderWidth: 3,
                hoverOffset: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            animation: { duration: 1000, easing: 'easeOutCubic' },
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 8,
                        font: { size: 11, weight: '600' },
                    },
                },
            },
        },
    });
}

function updateCharts() {
    if (!radarChart) return;
    const data = getRadarData();
    radarChart.data.datasets[0].data = Object.values(data);
    radarChart.update('active');

    // Adjust bar based on style
    const scores = {
        scenic:    [91, 48, 75, 76],
        adventure: [72, 55, 94, 60],
        fastest:   [45, 96, 50, 70],
        luxury:    [80, 68, 58, 96],
    };
    barChart.data.datasets[0].data = scores[state.travelStyle] || scores.scenic;
    barChart.update('active');

    // Adjust doughnut by budget
    const costs = {
        low:    [28, 26, 30, 16],
        medium: [22, 38, 24, 16],
        high:   [14, 48, 20, 18],
    };
    doughnutChart.data.datasets[0].data = costs[state.budget] || costs.medium;
    doughnutChart.update('active');
}

// ── Trip Memory (localStorage) ────────────────────────────
const STORAGE_KEY = 'rtp_saved_trips';

function getSavedTrips() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
}

function saveTrips(trips) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

function setupSaveButton() {
    document.getElementById('saveTripBtn').addEventListener('click', () => {
        const trips = getSavedTrips();
        const LABELS = { hiking:'Hiking', food:'Food', photography:'Photography',
                         history:'History', parks:'Parks', towns:'Small Towns' };
        const trip = {
            id: Date.now(),
            name: `${capitalize(state.travelStyle)} Trip — ${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}`,
            style: state.travelStyle,
            budget: state.budget,
            driving: state.driving,
            interests: state.interests.map(i => LABELS[i] || i),
            natureCity: state.natureCity,
            cost: computeEstimatedCost(),
            savedAt: new Date().toISOString(),
        };
        trips.unshift(trip);
        saveTrips(trips);
        renderSavedTrips();
        flashSaveButton();
    });
}

function computeEstimatedCost() {
    const base = { low: 800, medium: 1240, high: 2200 };
    const drivingMult = { 2: 0.7, 5: 1, 8: 1.35 };
    return Math.round((base[state.budget] || 1240) * (drivingMult[state.driving] || 1));
}

function flashSaveButton() {
    const btn = document.getElementById('saveTripBtn');
    btn.textContent = '✓ Saved!';
    btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    setTimeout(() => {
        btn.textContent = '＋ Save Current Trip';
        btn.style.background = '';
    }, 1800);
}

function renderSavedTrips() {
    const list = document.getElementById('savedTripsList');
    const trips = getSavedTrips();

    if (trips.length === 0) {
        list.innerHTML = `
            <div class="db-saved-empty">
                <span class="db-saved-empty__icon">🗺</span>
                No saved trips yet. Configure your profile and save a route!
            </div>`;
        return;
    }

    list.innerHTML = trips.map(trip => `
        <div class="db-trip-item" data-id="${trip.id}">
            <div class="db-trip-item__info">
                <p class="db-trip-item__name">${escHtml(trip.name)}</p>
                <div class="db-trip-item__meta">
                    <span class="db-trip-item__meta-pill">${capitalize(trip.style)}</span>
                    <span class="db-trip-item__meta-pill">$${trip.cost.toLocaleString()}</span>
                    <span>${new Date(trip.savedAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
                </div>
            </div>
            <div class="db-trip-item__actions">
                <button class="db-btn db-btn--sm db-btn--ghost" onclick="viewTrip(${trip.id})">View</button>
                <button class="db-btn db-btn--sm db-btn--ghost" onclick="shareTrip(${trip.id})">Share</button>
                <button class="db-btn db-btn--sm db-btn--danger" onclick="deleteTrip(${trip.id})">✕</button>
            </div>
        </div>`
    ).join('');
}

function viewTrip(id) {
    const trip = getSavedTrips().find(t => t.id === id);
    if (!trip) return;
    // Restore profile state
    state.travelStyle = trip.style;
    state.budget = trip.budget;
    state.driving = trip.driving;
    state.natureCity = trip.natureCity;

    // Sync UI pills
    syncPillGroup('travelStyleGroup', trip.style);
    syncPillGroup('budgetGroup', trip.budget);
    syncPillGroup('drivingGroup', String(trip.driving));

    const slider = document.getElementById('natureCitySlider');
    if (slider) { slider.value = trip.natureCity; slider.dispatchEvent(new Event('input')); }

    onProfileChange();

    // Scroll to top of right column
    document.querySelector('.db-col--right').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function syncPillGroup(groupId, value) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll('.db-pill').forEach(btn => {
        btn.classList.toggle('db-pill--active', btn.dataset.value === value);
    });
}

function shareTrip(id) {
    const trip = getSavedTrips().find(t => t.id === id);
    if (!trip) return;
    const shareText = JSON.stringify({
        name: trip.name,
        style: trip.style,
        budget: trip.budget,
        interests: trip.interests,
        estimatedCost: '$' + trip.cost,
        link: window.location.href,
    }, null, 2);

    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).then(() => alert('Trip data copied to clipboard!')).catch(() => fallbackShare(shareText));
    } else {
        fallbackShare(shareText);
    }
}

function fallbackShare(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    alert('Trip data copied to clipboard!');
}

function deleteTrip(id) {
    if (!confirm('Delete this saved trip?')) return;
    saveTrips(getSavedTrips().filter(t => t.id !== id));
    renderSavedTrips();
}

// ── Helpers ───────────────────────────────────────────────
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function escHtml(str) {
    return str.replace(/[&<>"']/g, c =>
        ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])
    );
}

// ── Initial profile render (after all setup) ──────────────
setTimeout(updateProfileSummary, 50);
