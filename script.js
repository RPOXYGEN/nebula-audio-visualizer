
const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let audioCtx;
let analyzer;
let data;

let waveformData;
let visualizerMode = "mirrored";

const heavenBtn = document.getElementById("heavenBtn");
const musicInfo = document.getElementById("musicInfo");

const mirroredBtn = document.getElementById("mirroredBtn");
const waveformBtn = document.getElementById("waveformBtn");
const orbBtn = document.getElementById("orbBtn");
const discoBtn = document.getElementById("discoBtn");

const orbOptions = document.getElementById("orbOptions");
const particleSlider = document.getElementById("particleSlider");
const particleValue = document.getElementById("particleValue");
const explosionToggle = document.getElementById("explosionToggle");
const explosionBoost = document.getElementById("explosionBoost");

const fullscreenBtn = document.getElementById("fullscreenBtn");
const visualizerStage = document.getElementById("visualizerStage");

let particles = [];
let explosions = [];
let moodColor = 260;
let discoHue = 0;
let previousEnergy = 0;
let previousBass = 0;
let previousTreble = 0;
let explosionCooldown = 0;
let discoPulse = 0;
let animationStarted = false;

let currentTrack = "heaven";

file.onchange = () => {
    if (!file.files.length) return;

    currentTrack = "custom";

    audio.src = URL.createObjectURL(file.files[0]);
    audio.load();

    musicInfo.classList.remove("active");
};

heavenBtn.onclick = async () => {
    currentTrack = "heaven";

    audio.src = "music/Heaven.wav";
    audio.load();

    musicInfo.classList.add("active");

    try {
        await audio.play();
    } catch (error) {
        console.log("Playback error:", error);
    }
};

function setMode(mode) {
    visualizerMode = mode;
    orbOptions.classList.toggle("active", mode === "orb");
}

mirroredBtn.onclick = () => setMode("mirrored");
waveformBtn.onclick = () => setMode("waveform");
orbBtn.onclick = () => setMode("orb");
discoBtn.onclick = () => setMode("disco");

particleSlider.oninput = () => {
    particleValue.textContent = particleSlider.value;

    if (data) {
        createParticles(Number(particleSlider.value));
    }
};

fullscreenBtn.onclick = async () => {
    try {
        if (!document.fullscreenElement) {
            await visualizerStage.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.log("Fullscreen error:", error);
    }
};

function resizeCanvas() {
    if (document.fullscreenElement === visualizerStage) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    } else {
        canvas.width = 1600;
        canvas.height = 650;
    }
}

document.addEventListener("fullscreenchange", () => {
    fullscreenBtn.textContent = document.fullscreenElement
        ? "Exit Fullscreen"
        : "Fullscreen";

    resizeCanvas();
});

window.addEventListener("resize", () => {
    if (document.fullscreenElement === visualizerStage) {
        resizeCanvas();
    }
});

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;
        analyzer.smoothingTimeConstant = 0.5;

        data = new Uint8Array(analyzer.frequencyBinCount);
        waveformData = new Uint8Array(analyzer.fftSize);

        createParticles(Number(particleSlider.value));
    }

    audioCtx.resume();

    if (!animationStarted) {
        animationStarted = true;
        draw();
    }
};

audio.onended = () => {
    if (currentTrack === "heaven") {
        musicInfo.classList.remove("active");
    }
};

function createParticles(count) {
    const oldParticles = particles;

    particles = [];

    for (let i = 0; i < count; i++) {
        if (oldParticles[i]) {
            particles.push(oldParticles[i]);
            continue;
        }

        const angle = Math.random() * Math.PI * 2;

        particles.push({
            angle: angle,
            radius: 125 + Math.random() * 55,
            size: 1 + Math.random() * 2.5,
            speed: (Math.random() - 0.5) * 0.012,
            phase: Math.random() * Math.PI * 2,
            frequencyIndex: Math.floor(Math.random() * data.length),
            drift: 2 + Math.random() * 9,
            response: 15 + Math.random() * 45,
            orbSideResponse: 35 + Math.random() * 100,
            orbCurrentSpread: 0,
            discoSpeed: (Math.random() - 0.5) * 0.018,
            discoRadius: 15 + Math.random() * 300,
            discoCurrentRadius: 15 + Math.random() * 300,
            discoPhase: Math.random() * Math.PI * 2,
            discoDrift: 15 + Math.random() * 65,
            discoDirection: Math.random() * Math.PI * 2,
            discoResponse: 45 + Math.random() * 130
        });
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!analyzer) {
        requestAnimationFrame(draw);
        return;
    }

    if (visualizerMode === "mirrored") {
        drawMirrored();
    } else if (visualizerMode === "waveform") {
        drawWaveform();
    } else if (visualizerMode === "orb") {
        drawOrb();
    } else if (visualizerMode === "disco") {
        drawDisco();
    }

    requestAnimationFrame(draw);
}

function drawMirrored() {
    analyzer.getByteFrequencyData(data);

    const barWidth = canvas.width / data.length;
    const centerY = canvas.height / 2;

    for (let i = 0; i < data.length; i++) {
        const amplitude = data[i] / 255;
        const height = amplitude * centerY;
        const hue = 280 - amplitude * 100;

        ctx.fillStyle = `hsl(${hue}, 90%, ${45 + amplitude * 20}%)`;

        ctx.fillRect(i * barWidth, centerY - height, barWidth - 1, height);
        ctx.fillRect(i * barWidth, centerY, barWidth - 1, height);
    }
}

function drawWaveform() {
    analyzer.getByteTimeDomainData(waveformData);

    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8b5cf6";

    for (let i = 0; i < waveformData.length; i++) {
        const x = (i / (waveformData.length - 1)) * canvas.width;
        const y = (waveformData[i] / 128) * (canvas.height / 2);

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.stroke();
}

function getAudioEnergy() {
    analyzer.getByteFrequencyData(data);

    let total = 0;
    let bass = 0;
    let treble = 0;
    let weighted = 0;

    for (let i = 0; i < data.length; i++) {
        total += data[i];
        weighted += data[i] * i;

        if (i < 15) {
            bass += data[i];
        }

        if (i >= 40) {
            treble += data[i];
        }
    }

    return {
        energy: total / data.length / 255,
        bass: bass / 15 / 255,
        treble: treble / (data.length - 40) / 255,
        centroid: weighted / (total || 1) / data.length
    };
}

function drawOrb() {
    const sound = getAudioEnergy();

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const warmth = Math.min(1, sound.energy * 0.8 + sound.centroid * 0.7);
    const targetColor = 260 - warmth * 240;

    moodColor += (targetColor - moodColor) * 0.025;

    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (explosionToggle.checked) {
        checkExplosion(sound, centerX, centerY);
    } else {
        previousEnergy = sound.energy;
        previousBass = sound.bass;
        previousTreble = sound.treble;
    }

    drawNebulaPlanet(centerX, centerY, sound);

    for (let particle of particles) {
        const frequency = data[particle.frequencyIndex] / 255;

        particle.angle += particle.speed;

        const movement = Math.sin(particle.phase) * particle.drift;
        particle.phase += 0.015 + frequency * 0.04;

        const radius = particle.radius + frequency * particle.response + movement;

        const sideDirection = Math.cos(particle.angle);

        const peakSpread = sound.energy * particle.orbSideResponse * 1.5;
        const frequencySpread = frequency * particle.orbSideResponse * 1.8;

        const targetSpread = peakSpread + frequencySpread;

        particle.orbCurrentSpread +=
            (targetSpread - particle.orbCurrentSpread) * 0.09;

        const x = centerX +
            Math.cos(particle.angle) * radius +
            sideDirection * particle.orbCurrentSpread;

        const y = centerY +
            Math.sin(particle.angle) * radius;

        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${moodColor + frequency * 25}, 85%, ${65 + frequency * 20}%)`;
        ctx.fill();
    }

    drawExplosions();
}

function checkExplosion(sound, centerX, centerY) {
    const energyIncrease = sound.energy - previousEnergy;
    const bassIncrease = sound.bass - previousBass;
    const trebleIncrease = sound.treble - previousTreble;

    const boost = explosionBoost.checked;

    const energyLimit = boost ? 0.28 : 0.36;
    const bassLimit = boost ? 0.30 : 0.40;
    const trebleLimit = boost ? 0.16 : 0.23;
    const riseLimit = boost ? 0.008 : 0.018;
    const cooldown = boost ? 38 : 65;

    const bassHit = sound.energy > energyLimit &&
        sound.bass > bassLimit &&
        bassIncrease > riseLimit;

    const trebleHit = sound.energy > energyLimit &&
        sound.treble > trebleLimit &&
        trebleIncrease > riseLimit;

    if (
        (bassHit || trebleHit) &&
        explosionCooldown <= 0 &&
        explosions.length < 3
    ) {
        const peak = Math.max(sound.energy, sound.bass, sound.treble);

        let maxExplosions = 1;

        if (peak > 0.65) {
            maxExplosions = 3;
        } else if (peak > 0.45) {
            maxExplosions = 2;
        }

        const availableSlots = 3 - explosions.length;
        const explosionCount = Math.min(
            Math.floor(Math.random() * maxExplosions) + 1,
            availableSlots
        );

        for (let i = 0; i < explosionCount; i++) {
            const x = 50 + Math.random() * (canvas.width - 100);
            const y = 50 + Math.random() * (canvas.height - 100);

            createExplosion(x, y, boost);
        }

        explosionCooldown = cooldown;
    }

    previousEnergy = sound.energy;
    previousBass = sound.bass;
    previousTreble = sound.treble;

    if (explosionCooldown > 0) {
        explosionCooldown--;
    }
}

function createExplosion(x, y, boost) {
    const color = Math.random() * 360;
    const sparks = [];
    const sparkCount = boost ? 125 : 85;

    for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (boost ? 2 : 1.5) + Math.random() * (boost ? 8 : 6);

        sparks.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 1 + Math.random() * 2.5,
            life: 1
        });
    }

    explosions.push({
        x: x,
        y: y,
        color: color,
        sparks: sparks,
        life: 1
    });
}

function drawExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];

        explosion.life -= 0.012;

        for (let spark of explosion.sparks) {
            spark.x += spark.vx;
            spark.y += spark.vy;

            spark.vx *= 0.985;
            spark.vy *= 0.985;
            spark.vy += 0.025;
            spark.life -= 0.012;

            ctx.beginPath();
            ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${explosion.color}, 100%, 65%, ${Math.max(0, spark.life)})`;
            ctx.fill();
        }

        if (explosion.life <= 0) {
            explosions.splice(i, 1);
        }
    }
}

function drawDisco() {
    const sound = getAudioEnergy();

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const energy = Math.pow(sound.energy, 1.4);
    const bass = Math.pow(sound.bass, 1.3);

    const movementSpeed = 0.001 + energy * 0.12 + bass * 0.16;
    const expansion = energy * 260 + bass * 220;

    discoHue = (discoHue + 0.05 + energy * 2.5) % 360;
    discoPulse += movementSpeed;

    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let ring = 0; ring < 5; ring++) {
        const radius = 90 + ring * 85 + Math.sin(discoPulse * 2 + ring) * (5 + energy * 35) + expansion * 0.15;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${(discoHue + ring * 65) % 360}, 100%, 60%, ${0.04 + energy * 0.2})`;
        ctx.lineWidth = 1 + energy * 5;
        ctx.stroke();
    }

    for (let particle of particles) {
        const frequency = data[particle.frequencyIndex] / 255;

        const particleEnergy = Math.pow(frequency, 1.2);

        particle.discoPhase += movementSpeed + particleEnergy * 0.12;
        particle.discoDirection += particle.discoSpeed * (0.03 + energy * 9 + bass * 8);

        const wave = Math.sin(particle.discoPhase) * (particle.discoDrift * 0.15 + energy * 100);
        const randomMotion = Math.cos(particle.phase + discoPulse) * (5 + energy * 100);

        const frequencyPush = particleEnergy * particle.discoResponse * 2.2;
        const bassPush = expansion;

        const targetRadius = particle.discoRadius + frequencyPush + bassPush + wave + randomMotion;

        particle.discoCurrentRadius += (targetRadius - particle.discoCurrentRadius) * (0.015 + energy * 0.18);

        const angle = particle.discoDirection + particle.angle + discoHue * Math.PI / 180;

        const x = centerX + Math.cos(angle) * particle.discoCurrentRadius;
        const y = centerY + Math.sin(angle) * particle.discoCurrentRadius;

        const hue = (discoHue + particle.angle * 55 + frequency * 180 + particle.phase * 25) % 360;
        const size = particle.size + particleEnergy * 6 + energy * 4;

        ctx.beginPath();
        ctx.arc(x, y, size * (2 + energy * 2), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, ${0.04 + energy * 0.18})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue}, 100%, ${55 + particleEnergy * 35}%)`;
        ctx.fill();

        particle.phase += movementSpeed * 2 + particleEnergy * 0.08;
    }

    const glowRadius = 180 + expansion * 1.2;

    const glow = ctx.createRadialGradient(
        centerX, centerY, 5,
        centerX, centerY, glowRadius
    );

    glow.addColorStop(0, `hsla(${discoHue}, 100%, 55%, ${0.02 + energy * 0.25})`);
    glow.addColorStop(0.35, `hsla(${(discoHue + 100) % 360}, 100%, 50%, ${0.01 + energy * 0.15})`);
    glow.addColorStop(0.7, `hsla(${(discoHue + 200) % 360}, 100%, 50%, ${0.01 + energy * 0.08})`);
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawNebulaPlanet(centerX, centerY, sound) {
    const energy = sound.energy;
    const hue = moodColor;

    const glowSize = 115 + energy * 35;
    const planetSize = 43 + energy * 5;

    const atmosphere = ctx.createRadialGradient(
        centerX, centerY, 5,
        centerX, centerY, glowSize
    );

    atmosphere.addColorStop(0, `hsla(${hue}, 90%, 55%, ${0.08 + energy * 0.12})`);
    atmosphere.addColorStop(0.45, `hsla(${hue + 25}, 85%, 45%, ${0.045 + energy * 0.08})`);
    atmosphere.addColorStop(1, "transparent");

    ctx.fillStyle = atmosphere;
    ctx.fillRect(
        centerX - glowSize,
        centerY - glowSize,
        glowSize * 2,
        glowSize * 2
    );

    const planet = ctx.createRadialGradient(
        centerX - planetSize * 0.35,
        centerY - planetSize * 0.4,
        2,
        centerX,
        centerY,
        planetSize
    );

    planet.addColorStop(0, `hsla(${hue + 20}, 65%, 30%, 0.18)`);
    planet.addColorStop(0.5, `hsla(${hue}, 70%, 16%, 0.22)`);
    planet.addColorStop(0.85, `hsla(${hue - 20}, 80%, 8%, 0.28)`);
    planet.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.beginPath();
    ctx.arc(centerX, centerY, planetSize, 0, Math.PI * 2);
    ctx.fillStyle = planet;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, planetSize + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${hue}, 90%, 65%, ${0.08 + energy * 0.18})`;
    ctx.lineWidth = 2;
    ctx.stroke();
}

window.addEventListener("load", async () => {
    try {
        await audio.play();
    } catch (error) {
        console.log("Autoplay blocked by browser.");
    }
});
