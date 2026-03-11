/* ===== Supabase Integration for GreenField NGO ===== */

const SUPABASE_URL = 'https://uaxssizghmnlwbhgnmkm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVheHNzaXpnaG1ubHdiaGdubWttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyMTQwMjksImV4cCI6MjA4ODc5MDAyOX0.gI_Y5juBzqQ8VpwffHH2CnDRDcze-BILE927dtd1zM4';

/* ---------- Lightweight Supabase REST helper ---------- */
const supabase = {
    async insert(table, data) {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `Failed to insert into ${table}`);
        }

        return await response.json();
    }
};

/* ---------- Toast Notification System ---------- */
function createToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
      position: fixed; top: 24px; right: 24px; z-index: 10000;
      display: flex; flex-direction: column; gap: 12px;
      pointer-events: none;
    `;
        document.body.appendChild(container);
    }
    return container;
}

function showToast(message, type = 'success') {
    const container = createToastContainer();
    const toast = document.createElement('div');

    const icons = { success: '✅', error: '❌', loading: '⏳' };
    const bgColors = {
        success: 'linear-gradient(135deg, #2d6a4f, #40916c)',
        error: 'linear-gradient(135deg, #c0392b, #e74c3c)',
        loading: 'linear-gradient(135deg, #2c3e50, #34495e)'
    };

    toast.style.cssText = `
    background: ${bgColors[type]};
    color: #fff; padding: 16px 24px; border-radius: 12px;
    font-family: 'Inter', -apple-system, sans-serif;
    font-size: 14px; font-weight: 500;
    box-shadow: 0 8px 32px rgba(0,0,0,0.25);
    display: flex; align-items: center; gap: 10px;
    pointer-events: auto;
    animation: toastSlideIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    max-width: 400px; backdrop-filter: blur(10px);
  `;

    toast.innerHTML = `<span style="font-size:18px;">${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);

    // Add animation keyframes if not already added
    if (!document.getElementById('toast-keyframes')) {
        const style = document.createElement('style');
        style.id = 'toast-keyframes';
        style.textContent = `
      @keyframes toastSlideIn {
        from { transform: translateX(120%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes toastSlideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(120%); opacity: 0; }
      }
    `;
        document.head.appendChild(style);
    }

    if (type !== 'loading') {
        setTimeout(() => {
            toast.style.animation = 'toastSlideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    return toast;
}

/* ---------- Button Loading State ---------- */
function setButtonLoading(btn, loading) {
    if (loading) {
        btn.dataset.originalText = btn.innerHTML;
        btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px;">
      <span style="width:18px;height:18px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block;"></span>
      Submitting...
    </span>`;
        btn.disabled = true;
        btn.style.opacity = '0.7';
        btn.style.cursor = 'not-allowed';

        if (!document.getElementById('spinner-keyframes')) {
            const style = document.createElement('style');
            style.id = 'spinner-keyframes';
            style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
            document.head.appendChild(style);
        }
    } else {
        btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    }
}

/* ---------- Form Handlers ---------- */

// ====== Contact Form ======
function initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        setButtonLoading(btn, true);

        const data = {
            full_name: form.querySelector('#contact-name').value.trim(),
            email: form.querySelector('#contact-email').value.trim(),
            subject: form.querySelector('#contact-subject').value,
            phone: form.querySelector('#contact-phone')?.value.trim() || null,
            message: form.querySelector('#contact-message').value.trim()
        };

        try {
            await supabase.insert('contact_submissions', data);
            showToast('Message sent successfully! We\'ll respond within 24 hours. 💚');
            form.reset();
        } catch (err) {
            console.error('Contact form error:', err);
            showToast('Something went wrong. Please try again.', 'error');
        } finally {
            setButtonLoading(btn, false);
        }
    });
}

// ====== Donation Form ======
function initDonationForm() {
    const form = document.querySelector('#donation-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        setButtonLoading(btn, true);

        const data = {
            full_name: form.querySelector('#donor-name').value.trim(),
            email: form.querySelector('#donor-email').value.trim(),
            amount: parseFloat(form.querySelector('#custom-amount').value),
            donor_message: form.querySelector('#donor-message')?.value.trim() || null
        };

        try {
            await supabase.insert('donations', data);
            showToast(`Thank you for your generous $${data.amount} donation! 💛 A confirmation email has been sent.`);
            form.reset();
        } catch (err) {
            console.error('Donation form error:', err);
            showToast('Something went wrong. Please try again.', 'error');
        } finally {
            setButtonLoading(btn, false);
        }
    });
}

// ====== Volunteer Application Form ======
function initVolunteerForm() {
    const form = document.querySelector('#volunteer-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        setButtonLoading(btn, true);

        const data = {
            full_name: form.querySelector('#vol-name').value.trim(),
            email: form.querySelector('#vol-email').value.trim(),
            phone: form.querySelector('#vol-phone')?.value.trim() || null,
            volunteer_type: form.querySelector('#vol-type').value,
            skills: form.querySelector('#vol-skills')?.value.trim() || null,
            motivation: form.querySelector('#vol-message').value.trim()
        };

        try {
            await supabase.insert('volunteer_applications', data);
            showToast('Application submitted! We\'ll contact you within 48 hours. 🌱');
            form.reset();
        } catch (err) {
            console.error('Volunteer form error:', err);
            showToast('Something went wrong. Please try again.', 'error');
        } finally {
            setButtonLoading(btn, false);
        }
    });
}

// ====== Newsletter Subscription ======
function initNewsletterForms() {
    const forms = document.querySelectorAll('.newsletter-form');
    if (!forms.length) return;

    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            const emailInput = form.querySelector('input[type="email"]');
            setButtonLoading(btn, true);

            const data = {
                email: emailInput.value.trim()
            };

            try {
                await supabase.insert('newsletter_subscribers', data);
                showToast('You\'re subscribed! Welcome to the GreenField community. 🌿');
                form.reset();
            } catch (err) {
                if (err.message && err.message.includes('duplicate')) {
                    showToast('You\'re already subscribed! Thank you. 💚');
                } else {
                    console.error('Newsletter error:', err);
                    showToast('Something went wrong. Please try again.', 'error');
                }
            } finally {
                setButtonLoading(btn, false);
            }
        });
    });
}

/* ---------- Auto-initialize on page load ---------- */
document.addEventListener('DOMContentLoaded', () => {
    initContactForm();
    initDonationForm();
    initVolunteerForm();
    initNewsletterForms();
});
