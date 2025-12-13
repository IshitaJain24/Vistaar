// =======================================================
// --- 1. GLOBAL FUNCTIONS (REQUIRED FOR SINGLE CLICK) ---
// =======================================================

// --- THEME SWITCHER ---
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const target = current === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', target);
    localStorage.setItem('vistaar-theme', target);
}

// --- VOICE AI ---
function startVoice() {
    const overlay = document.getElementById('voice-overlay');
    if (overlay) overlay.classList.add('active');
    
    // Check browser support
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(SR) {
        const r = new SR();
        r.lang = 'en-IN'; // Indian English
        r.start();
        
        r.onresult = e => {
            const t = e.results[0][0].transcript.toLowerCase();
            stopVoice(); // Close overlay immediately after hearing
            
            // Simple Voice Command Logic
            if(t.includes('invest') || t.includes('money')) {
                const incomeInput = document.getElementById('income');
                if(incomeInput) incomeInput.value = 1000000; // Demo auto-fill
                alert("Voice Command Recognized: Switching to Investment Mode");
            } else {
                alert("Heard: " + t);
            }
        }
        
        r.onerror = () => stopVoice();
    } else {
        alert("Voice recognition not supported in this browser."); 
        stopVoice();
    }
}

function stopVoice() { 
    const overlay = document.getElementById('voice-overlay');
    if (overlay) overlay.classList.remove('active'); 
}

// --- LOAD THEME IMMEDIATELY ---
(function() {
    const savedTheme = localStorage.getItem('vistaar-theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
})();


// =======================================================
// --- 2. DOM EVENTS (Typewriter, Particles, Search) ---
// =======================================================
document.addEventListener('DOMContentLoaded', function() {

    // --- A. TYPEWRITER EFFECT ---
    const typeEl = document.getElementById('typewriter');
    if(typeEl) {
        const phrases = ["Hello India.", "Namaste Bharat.", "Invest Smartly.", "Grow Together."];
        let pIndex = 0, cIndex = 0, isDeleting = false;
        
        function typeLoop() {
            const current = phrases[pIndex];
            typeEl.innerText = current.substring(0, cIndex);
            
            if(!isDeleting && cIndex < current.length) {
                cIndex++; setTimeout(typeLoop, 100);
            } else if (!isDeleting && cIndex === current.length) {
                isDeleting = true; setTimeout(typeLoop, 2000); // Pause at end
            } else if (isDeleting && cIndex > 0) {
                cIndex--; setTimeout(typeLoop, 50);
            } else {
                isDeleting = false; pIndex = (pIndex + 1) % phrases.length; setTimeout(typeLoop, 500);
            }
        }
        typeLoop();
    }

    // --- B. SLIDING NAV PILL ---
    const navLinks = document.querySelectorAll('.nav-item');
    const slider = document.querySelector('.nav-slider');
    const navContainer = document.querySelector('.nav-links');

    if (slider && navContainer) {
        const moveSlider = (element) => {
            const li = element.closest('li');
            if (!li) return;
            slider.style.width = `${li.offsetWidth}px`;
            slider.style.left = `${li.offsetLeft}px`;
            slider.style.opacity = '1';
        };

        navLinks.forEach(link => {
            link.addEventListener('mouseenter', (e) => moveSlider(e.target));
        });

        navContainer.addEventListener('mouseleave', () => slider.style.opacity = '0');
    }

    // --- C. API CALL (Scheme Finder) ---
    const finderForm = document.getElementById('finder-form');
    if (finderForm) {
        finderForm.addEventListener('submit', function(e) {
            e.preventDefault(); // STOP page reload
            const apiResultsDiv = document.getElementById('api-results');
            
            // Show loading state
            apiResultsDiv.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:20px;">Searching schemes...</p>';
            
            // Scroll to results immediately for better UX
            document.getElementById('portal').scrollIntoView({ behavior: 'smooth' });

            fetch('/find_schemes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    income: document.getElementById('income').value, 
                    age: document.getElementById('age').value, 
                    state: document.getElementById('state').value 
                }),
            })
            .then(res => res.json())
            .then(data => {
                apiResultsDiv.innerHTML = '';
                
                if(data.length > 0) {
                    data.forEach(s => {
                        const card = document.createElement('div');
                        card.className = 'scheme-card';
                        
                        // Dynamic HTML for Card
                        card.innerHTML = `
                            <h3>${s.name}</h3>
                            <p>${s.description}</p>
                            <div style="margin-top:10px; font-size:0.85rem; color:#059669; font-weight:600;">
                                <i class="fa-solid fa-check-circle"></i> ${s.alert}
                            </div>
                            <button class="particle-btn" style="margin-top:15px; width:100%; border-radius:10px;" onclick="location.href='/guide/${s.scheme_id}'">
                                View Details
                            </button>
                        `;
                        apiResultsDiv.appendChild(card);
                    });
                } else { 
                    apiResultsDiv.innerHTML = '<p style="text-align:center; margin-top:20px;">No schemes found for this criteria.</p>'; 
                }
            })
            .catch(err => {
                console.error(err);
                apiResultsDiv.innerHTML = '<p style="text-align:center; color:red; margin-top:20px;">Error connecting to server.</p>';
            });
        });
    }

    // --- D. FOOTER PARTICLES ("VISTAAR" Text Effect) ---
    const cvs = document.getElementById('particle-canvas');
    if(cvs) {
        const ctx = cvs.getContext('2d');
        let w, h, particles = [];
        const mouse = {x:null, y:null, r:100};
        
        function initCvs() { w=cvs.width=window.innerWidth; h=cvs.height=300; }
        
        window.addEventListener('mousemove', e => {
            const r = cvs.getBoundingClientRect();
            mouse.x = e.clientX - r.left; 
            mouse.y = e.clientY - r.top;
        });
        
        // Particle Class
        class P {
            constructor(x,y) { 
                this.x=x; this.y=y; this.bx=x; this.by=y; this.s=2; this.c='white'; 
            }
            draw() { 
                ctx.fillStyle=this.c; ctx.beginPath(); ctx.arc(this.x,this.y,this.s,0,Math.PI*2); ctx.fill(); 
            }
            update() {
                let dx=mouse.x-this.x, dy=mouse.y-this.y, d=Math.sqrt(dx*dx+dy*dy);
                
                // Interaction Logic (Repel from mouse)
                if(d<mouse.r) { 
                    this.x-=dx/d*5; this.y-=dy/d*5; this.c='#FF6B00'; 
                } else { 
                    this.x-=(this.x-this.bx)/10; this.y-=(this.y-this.by)/10; this.c='white'; 
                }
                this.draw();
            }
        }
        
        // Create Particles from Text
        function createP() {
            particles = [];
            // 1. Draw text to canvas invisibly
            ctx.fillStyle='white'; 
            ctx.font='900 100px Inter'; 
            ctx.textAlign='center';
            ctx.fillText('VISTAAR', w/2, h/2);
            
            // 2. Scan the canvas for pixels
            const data = ctx.getImageData(0,0,w,h).data;
            ctx.clearRect(0,0,w,h); 
            
            // 3. Create particles where pixels existed
            for(let y=0; y<h; y+=4) { // Density (lower is denser)
                for(let x=0; x<w; x+=4) {
                    if(data[(y*4*w)+(x*4)+3] > 128) { // If pixel is opaque
                        particles.push(new P(x,y));
                    }
                }
            }
        }
        
        function animate() { 
            ctx.clearRect(0,0,w,h); 
            particles.forEach(p=>p.update()); 
            requestAnimationFrame(animate); 
        }
        
        initCvs(); 
        // Small delay to ensure font is loaded before scanning
        setTimeout(() => { createP(); animate(); }, 500);
        window.addEventListener('resize', () => { initCvs(); createP(); });
    }
});