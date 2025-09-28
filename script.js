import * as THREE from 'three';

// Keep existing Three.js firework code but update colors to match new theme
class Firework {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.particles = [];
        this.exploded = false;
        this.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            Math.random() * 15 + 10,
            (Math.random() - 0.5) * 2
        );
        
        // Updated colors to match hazem.gg aesthetic
        const colors = [0x00ff88, 0x0099ff, 0xff00ff, 0x00ffff, 0xff6b6b];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        const geometry = new THREE.SphereGeometry(0.3, 8, 8);
        const material = new THREE.MeshBasicMaterial({ color: this.color });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(
            (Math.random() - 0.5) * 40,
            -20,
            (Math.random() - 0.5) * 40
        );
        
        scene.add(this.mesh);
    }
    
    update() {
        if (!this.exploded) {
            this.velocity.y -= 0.3;
            this.mesh.position.add(this.velocity.clone().multiplyScalar(0.1));
            
            if (this.velocity.y <= 0) {
                this.explode();
            }
        } else {
            this.particles.forEach((particle, index) => {
                particle.position.add(particle.velocity.clone().multiplyScalar(0.1));
                particle.velocity.multiplyScalar(0.98);
                particle.material.opacity -= 0.02;
                
                if (particle.material.opacity <= 0) {
                    this.scene.remove(particle);
                    this.particles.splice(index, 1);
                }
            });
        }
    }
    
    explode() {
        this.scene.remove(this.mesh);
        this.exploded = true;
        
        for (let i = 0; i < 50; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 4, 4);
            const material = new THREE.MeshBasicMaterial({ 
                color: this.color,
                transparent: true,
                opacity: 1
            });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.copy(this.mesh.position);
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20
            );
            
            this.particles.push(particle);
            this.scene.add(particle);
        }
    }
    
    isDead() {
        return this.exploded && this.particles.length === 0;
    }
}

// Initialize Three.js scene with dark background
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ 
    canvas: document.getElementById('fireworks'),
    alpha: true 
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
camera.position.z = 50;

const fireworks = [];

// Create floating particles for ambient effect
function createFloatingParticles() {
    const particlesContainer = document.getElementById('particles');
    
    setInterval(() => {
        if (Math.random() < 0.3) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.bottom = '0px';
            particle.style.animationDelay = Math.random() * 2 + 's';
            particle.style.animationDuration = (Math.random() * 2 + 2) + 's';
            
            particlesContainer.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 4000);
        }
    }, 500);
}

// Create fireworks periodically
function createFirework() {
    if (Math.random() < 0.02) {
        fireworks.push(new Firework(scene, camera));
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    createFirework();
    
    // Update fireworks
    for (let i = fireworks.length - 1; i >= 0; i--) {
        fireworks[i].update();
        if (fireworks[i].isDead()) {
            fireworks.splice(i, 1);
        }
    }
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation
animate();
createFloatingParticles();

// Create initial burst of fireworks
setTimeout(() => {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            fireworks.push(new Firework(scene, camera));
        }, i * 300);
    }
}, 500);

// Video tab functionality
const videoTabs = document.querySelectorAll('.video-tab');
const videoElement = document.querySelector('.birthday-video');
const placeholder = document.querySelector('.video-placeholder');
const unmuteButton = document.getElementById('unmuteButton');

// Video URLs (first one provided, others are placeholders)
const videoUrls = [
    'https://media.discordapp.net/attachments/1208093975811068013/1421601953078837341/New_Project_169_AD86508.mp4?ex=68daf2fd&is=68d9a17d&hm=127da16f7c412c0de9086a2cc95d742f79afd0579dc55c39a2dd567c811fa71b&',
    'https://media.discordapp.net/attachments/1208093975811068013/1421609546236825752/New_Project_152_B36D63A.mp4?ex=68dafa10&is=68d9a890&hm=d59718fd066b29fb77505a8bc78f671b73b3427ff7a244c4d6155658e84e0b00&',
    'https://media.discordapp.net/attachments/1208093975811068013/1421870444918738944/New_Project_152_Copy_CB93241.mp4?ex=68da9b8b&is=68d94a0b&hm=b395e513e0fcdcb625d586bc591b8bb14aba4040f0fc4fdaebf79789a50b10c8&',
    'https://media.discordapp.net/attachments/1208093975811068013/1421988386650198137/New_Project_175_7B66FA0.mp4?ex=68db0962&is=68d9b7e2&hm=0fd1ea08c8847d8c2c8f9f300ad623e0e6dfccc64d93f87dba920866e4a23d58&'
];

// Unmute functionality
let userInteracted = false;
let isMuted = true;

function updateUnmuteButton() {
    if (isMuted) {
        unmuteButton.classList.add('muted');
        unmuteButton.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
            </svg>
        `;
    } else {
        unmuteButton.classList.remove('muted');
        unmuteButton.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            </svg>
        `;
    }
}

async function unmuteVideo() {
    if (!userInteracted) {
        userInteracted = true;
    }
    
    try {
        videoElement.muted = false;
        await videoElement.play();
        isMuted = false;
        updateUnmuteButton();
    } catch (error) {
        console.error('Failed to unmute video:', error);
    }
}

function muteVideo() {
    videoElement.muted = true;
    isMuted = true;
    updateUnmuteButton();
}

unmuteButton.addEventListener('click', () => {
    if (isMuted) {
        unmuteVideo();
    } else {
        muteVideo();
    }
});

// Auto-unmute after first user interaction with the page
document.addEventListener('click', function handleFirstClick() {
    if (isMuted && userInteracted === false) {
        unmuteVideo();
    }
    document.removeEventListener('click', handleFirstClick);
}, { once: true });

// Also try to unmute on any touch event for mobile
document.addEventListener('touchstart', function handleFirstTouch() {
    if (isMuted && userInteracted === false) {
        unmuteVideo();
    }
    document.removeEventListener('touchstart', handleFirstTouch);
}, { once: true });

// Initialize button state
updateUnmuteButton();

videoTabs.forEach((tab, index) => {
    tab.addEventListener('click', async () => {
        // Update active tab
        videoTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update video source or show placeholder
        if (videoUrls[index]) {
            videoElement.style.display = 'none';
            placeholder.style.display = 'flex';
            
            try {
                videoElement.src = videoUrls[index];
                videoElement.load();
                
                // Wait for metadata to load
                await new Promise((resolve, reject) => {
                    videoElement.addEventListener('loadedmetadata', resolve, { once: true });
                    videoElement.addEventListener('error', reject, { once: true });
                    setTimeout(() => reject(new Error('Video load timeout')), 10000);
                });
                
                placeholder.style.display = 'none';
                videoElement.style.display = 'block';
                
                // Try to play with proper error handling
                try {
                    await videoElement.play();
                } catch (playError) {
                    console.log('Auto-play prevented:', playError);
                    // Video will show controls for manual play
                }
            } catch (error) {
                console.error('Video loading failed:', error);
                placeholder.innerHTML = '<p>Video failed to load</p>';
                placeholder.style.display = 'flex';
            }
        } else {
            videoElement.style.display = 'none';
            placeholder.style.display = 'flex';
            placeholder.innerHTML = '<p>Video will appear here</p>';
        }
    });
});