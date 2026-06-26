const questions = [
    { question: "How comprehensive is your OT/ICS asset inventory?", options: [{ text: "Automated, real-time visibility across all sites", points: 3 }, { text: "Partial visibility via periodic manual scans", points: 2 }, { text: "Basic spreadsheet, rarely updated", points: 1 }, { text: "We do not maintain an OT asset inventory", points: 0 }] },
    { question: "What level of network segmentation exists between IT and OT?", options: [{ text: "Strict physical separation or IDMZ with strict rules", points: 3 }, { text: "Logical segmentation using VLANs", points: 2 }, { text: "Some firewalls, but many permitted cross-zone connections", points: 1 }, { text: "Flat network architecture", points: 0 }] },
    { question: "How is remote access to manufacturing systems managed?", options: [{ text: "Zero Trust Network Access (ZTNA) with MFA", points: 3 }, { text: "VPN with MFA required", points: 2 }, { text: "Direct VPN or RDP without MFA", points: 1 }, { text: "Unrestricted remote access via third-parties", points: 0 }] },
    { question: "Are you continuously monitoring for threats in your OT environment?", options: [{ text: "Yes, 24/7 OT-specific SOC/MDR monitoring", points: 3 }, { text: "Yes, IT SOC with limited OT context", points: 2 }, { text: "Log collection only, reviewed post-incident", points: 1 }, { text: "No active monitoring in place", points: 0 }] },
    { question: "How frequently are vulnerability assessments performed on plant-floor systems?", options: [{ text: "Continuous passive scanning & prioritized patching", points: 3 }, { text: "Quarterly or annual passive scans", points: 2 }, { text: "Ad-hoc scans when time permits", points: 1 }, { text: "Never / purely rely on OEM vendors", points: 0 }] },
    { question: "Do you have an OT-specific Incident Response (IR) plan?", options: [{ text: "Yes, fully integrated with IT and tested annually", points: 3 }, { text: "Yes, but rarely tested or updated", points: 2 }, { text: "We use the general IT IR plan for OT", points: 1 }, { text: "No formal IR plan for manufacturing operations", points: 0 }] }
];

let currentQuestion = 0;
let userAnswers = new Array(questions.length).fill(null);
let animationId;
let assessmentStartTime;
let timerInterval;
let virusStartTime;
let virusAnimationId;

document.addEventListener('DOMContentLoaded', () => {
    initAnimations();
    document.getElementById('lead-form').addEventListener('submit', (e) => { e.preventDefault(); showResults(); });
    document.getElementById('prev-btn')?.addEventListener('click', prevQuestion);
    initCyberNetwork();
});

function initCyberNetwork() {
    const canvas = document.getElementById('cyber-network');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particlesArray = [];

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', function (event) { mouse.x = event.x; mouse.y = event.y; });
    window.addEventListener('resize', function () { canvas.width = window.innerWidth; canvas.height = window.innerHeight; initParticles(); });
    window.addEventListener('mouseout', function () { mouse.x = null; mouse.y = null; });

    class Particle {
        constructor(x, y, dx, dy, size, color) {
            this.x = x; this.y = y; this.dx = dx; this.dy = dy; this.size = size; this.color = color;
            this.baseX = this.x; this.baseY = this.y;
        }
        draw() {
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color; ctx.fill();
        }
        update() {
            if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
            if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;

            let dx = mouse.x - this.x; let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius) {
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= (dx / distance) * force * 5;
                this.y -= (dy / distance) * force * 5;
            } else {
                if (this.x !== this.baseX) this.x -= (this.x - this.baseX) / 10;
                if (this.y !== this.baseY) this.y -= (this.y - this.baseY) / 10;
            }
            this.baseX += this.dx * 0.2; this.baseY += this.dy * 0.2;
            this.draw();
        }
    }

    function initParticles() {
        particlesArray = [];
        let numberOfParticles = (canvas.width * canvas.height) / 8000;
        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 2) + 0.5;
            let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
            let dx = (Math.random() * 2) - 1; let dy = (Math.random() * 2) - 1;
            let color = Math.random() > 0.5 ? '#00F0FF' : '#8A2BE2';
            particlesArray.push(new Particle(x, y, dx, dy, size, color));
        }
    }

    function connect() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                    + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                    ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - (distance / 20000)) * 0.3})`;
                    ctx.lineWidth = 1; ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        animationId = requestAnimationFrame(animate);
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        particlesArray.forEach(p => p.update());
        connect();
    }
    initParticles(); animate();
}

function initAnimations() {
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); } });
    }, { root: null, rootMargin: '0px', threshold: 0.1 });
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
}

function startAssessment(e) {
    if (e) e.preventDefault();
    document.getElementById('landing-main').classList.add('hidden');
    document.getElementById('assessment-main').classList.remove('hidden');

    // Smooth scroll to top of assessment panel
    window.scrollTo({ top: 0, behavior: 'smooth' });
    currentQuestion = 0;
    userAnswers.fill(null);

    // Start Gamification Decryption Loop
    assessmentStartTime = Date.now();
    updateGamificationTimer();
    timerInterval = setInterval(updateGamificationTimer, 120);

    // Start Independent 15-second Virus Crawler
    virusStartTime = Date.now();
    updateVirusCrawler();

    loadQuestion();
    setTimeout(() => document.getElementById('assessment-main').classList.add('visible'), 50);
}

function updateGamificationTimer() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";
    let randomString = "";
    for (let i = 0; i < 6; i++) randomString += chars.charAt(Math.floor(Math.random() * chars.length));

    const track = document.getElementById('gamification-track');
    const isCompromised = track ? track.classList.contains('compromised') : false;

    const timerEl = document.getElementById('gamification-timer');
    if (timerEl) {
        if (isCompromised) {
            timerEl.innerText = `[ ERROR: BREACHED ]`;
            timerEl.style.color = 'var(--danger)';
            timerEl.style.textShadow = '0 0 10px rgba(225, 29, 72, 0.8)';
            timerEl.style.animation = 'glitch-anim 0.2s infinite';
            clearInterval(timerInterval); // Stop calculating fast crypto
        } else {
            timerEl.innerText = `BYPASSING... [${randomString}]`;
            timerEl.style.color = '#00FF41';
            timerEl.style.textShadow = '0 0 5px rgba(0, 255, 65, 0.5)';
        }
    }
}

function updateVirusCrawler() {
    const elapsed = Date.now() - virusStartTime;
    // 20 seconds to reach 100%
    let pct = (elapsed / 20000) * 100;

    let isFinished = false;
    if (pct >= 100) {
        pct = 100;
        isFinished = true;
    } else {
        virusAnimationId = requestAnimationFrame(updateVirusCrawler);
    }

    const track = document.getElementById('gamification-track');
    if (track) {
        track.style.setProperty('--virus-progress', `${pct}%`);
        if (isFinished) {
            track.classList.add('compromised');
            // Trigger 1 last evaluation of timer string to hard-lock the BREACHED state immediately
            updateGamificationTimer();
        } else {
            track.classList.remove('compromised');
        }
    }
}

function loadQuestion() {
    const q = questions[currentQuestion];
    document.getElementById('question-counter').innerText = `Question ${currentQuestion + 1} of ${questions.length}`;

    // Add glitch effect on question change
    const qText = document.getElementById('question-text');
    qText.innerText = q.question;
    qText.style.animation = 'none';
    void qText.offsetWidth; // trigger reflow
    qText.style.animation = 'glitch-anim 0.4s ease-out';

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = `option-btn ${userAnswers[currentQuestion] === index ? 'selected' : ''}`;
        btn.innerHTML = `<span class="option-letter">${letters[index]}</span> <span class="option-text">${opt.text}</span>`;
        btn.onclick = () => selectOption(index);
        optionsContainer.appendChild(btn);
    });

    document.getElementById('prev-btn').style.visibility = currentQuestion > 0 ? 'visible' : 'hidden';
}

function selectOption(index) {
    userAnswers[currentQuestion] = index;
    document.querySelectorAll('.option-btn').forEach((btn, i) => btn.classList.toggle('selected', i === index));
    setTimeout(() => { nextQuestion(); }, 400);
}

function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++; loadQuestion();
    } else {
        showLeadCapture();
    }
}

function prevQuestion() {
    if (currentQuestion > 0) { currentQuestion--; loadQuestion(); }
}

function showLeadCapture() {
    clearInterval(timerInterval); // Stop gamification timer
    if (virusAnimationId) cancelAnimationFrame(virusAnimationId); // Stop virus crawler if not done

    document.getElementById('assessment-main').classList.add('hidden');
    document.getElementById('lead-capture-main').classList.remove('hidden');

    setTimeout(() => document.getElementById('lead-capture-main').classList.add('visible'), 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showResults() {
    document.getElementById('lead-capture-main').classList.add('hidden');
    document.getElementById('result-main').classList.remove('hidden');
    setTimeout(() => document.getElementById('result-main').classList.add('visible'), 50);

    let rawScore = userAnswers.reduce((acc, ansIndex, qIndex) => acc + (ansIndex !== null ? questions[qIndex].options[ansIndex].points : 0), 0);
    let score = Math.round((rawScore / 18) * 100);

    let currentScore = 0;
    const scoreEl = document.getElementById('final-score');
    scoreEl.innerText = "0";
    const interval = setInterval(() => {
        if (currentScore >= score) { clearInterval(interval); scoreEl.innerText = score; }
        else { currentScore += Math.ceil((score - currentScore) / 10) || 1; scoreEl.innerText = currentScore; }
    }, 40);

    const badge = document.getElementById('risk-badge');
    const dynamicReasoning = document.getElementById('dynamic-reasoning');
    badge.className = 'risk-badge';

    let reasoningHTML = '';

    if (score >= 83) {
        badge.innerText = "Mature"; badge.classList.add('risk-mature');
        reasoningHTML = `
            <p style="color: var(--success); font-weight: 600; font-size: 1.25rem; text-align: center; margin-bottom: 2rem;">
                You are ahead of most manufacturing organizations. Focus on continuous optimization.
            </p>
        `;
    } else if (score >= 50) {
        badge.innerText = "Moderate Risk"; badge.classList.add('risk-moderate');
        reasoningHTML = `
            <p style="color: var(--warning); font-weight: 600; font-size: 1.25rem; text-align: center; margin-bottom: 2rem;">
                Your organization has foundational security controls in place, but there are gaps that can be exploited.
            </p>
            <p><strong>Common indicators at this stage:</strong></p>
            <ul>
                <li>Partial visibility into OT/ICS environments</li>
                <li>Inconsistent backup testing</li>
                <li>Limited monitoring of third-party access</li>
                <li>Detection delays in identifying threats</li>
            </ul>
            <p>These are not uncommon—but they are frequently targeted entry points.</p>
            <h4 class="mt-4">What this means operationally:</h4>
            <p>An incident may not be prevented, but more importantly—<br/><strong>it may not be detected early enough to minimize impact.</strong></p>
        `;
    } else {
        badge.innerText = "High Risk"; badge.classList.add('risk-high');
        reasoningHTML = `
            <p style="color: var(--danger); font-weight: 600; font-size: 1.25rem; text-align: center; margin-bottom: 2rem;">
                Your environment shows critical exposure across multiple areas.
            </p>
            <p><strong>This typically indicates:</strong></p>
            <ul>
                <li>Limited visibility into operational systems</li>
                <li>Lack of tested recovery mechanisms</li>
                <li>Uncontrolled or unmonitored access</li>
                <li>Absence of structured incident response</li>
            </ul>
            <p>In manufacturing environments, this risk goes beyond IT.</p>
            <h4 class="mt-4">Potential impact includes:</h4>
            <ul>
                <li>Production downtime</li>
                <li>Delayed recovery</li>
                <li>Data exposure</li>
                <li>Operational disruption</li>
            </ul>
            <p style="color: var(--danger); font-weight: 600; margin-top: 1rem;">Immediate attention is recommended.</p>
        `;
    }

    if (dynamicReasoning) {
        dynamicReasoning.innerHTML = `<p style="color: var(--accent-1); text-align: center; font-family: monospace; font-size: 1.15rem; margin-top: 2rem; margin-bottom: 2rem; animation: glitch-anim 0.5s infinite;">INITIALIZING AI DIAGNOSTIC ROUTINE...</p>`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const payload = {
        fullName: document.getElementById('fullName').value,
        companyName: document.getElementById('companyName').value,
        workEmail: document.getElementById('workEmail').value,
        score: score,
        riskBadge: badge.innerText,
        answers: userAnswers.map((ansIndex, qIndex) => ({
            question: questions[qIndex].question,
            answer: ansIndex !== null ? questions[qIndex].options[ansIndex].text : 'No Answer'
        }))
    };

    fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
        .then(res => res.json())
        .then(data => {
            if (data.aiEvaluation && dynamicReasoning) {
                dynamicReasoning.innerHTML = data.aiEvaluation;
            } else if (dynamicReasoning) {
                dynamicReasoning.innerHTML = reasoningHTML; // Hardcoded fallback
            }
        })
        .catch(err => {
            console.error("Error submitting lead:", err);
            if (dynamicReasoning) dynamicReasoning.innerHTML = reasoningHTML; // Hardcoded fallback
        });
}

function smoothScroll(e) {
    if (document.getElementById('landing-main').classList.contains('hidden')) return;
    e.preventDefault();
    const target = document.querySelector(e.currentTarget.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
