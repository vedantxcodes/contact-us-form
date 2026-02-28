document.addEventListener('DOMContentLoaded', () => {
    // 1. Setup Redirect URL dynamically so FormSubmit brings users right back here
    const nextUrlInput = document.getElementById('nextUrl');
    if (nextUrlInput) {
        // Appends to the current domain, so the user doesn't end up on FormSubmit's default page forever
        nextUrlInput.value = window.location.href;
    }

    // 2. Add subtle 3D hovering effect for the glass panel based on mouse movement (Desktop only)
    const wrapper = document.querySelector('.form-wrapper');

    // Check if device supports hover
    const isHoverableDevice = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isHoverableDevice && wrapper) {
        document.addEventListener('mousemove', (e) => {
            // Calculate mouse position relative to center of screen (-1 to 1)
            const xAxis = (window.innerWidth / 2 - e.pageX) / 50;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 50;

            // Apply slight rotation based on cursor
            wrapper.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        // Reset transform when mouse leaves the document
        document.addEventListener('mouseleave', () => {
            wrapper.style.transform = `rotateY(0deg) rotateX(0deg)`;
        });
    }

    // 3. Handle Form Validation Visuals & Submission Redirects
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');

    // 4. Check URL parameters to see if we just came back from a successful submission
    const urlParams = new URLSearchParams(window.location.search);

    // Always attach submission logic so the form works even after clicking "Start New Form"
    if (contactForm && submitBtn) {
        // Tell FormSubmit where to send the user after successfully sending the email.
        const nextUrlInput = document.getElementById('nextUrl');
        if (nextUrlInput) {
            let baseUrl = window.location.href.split('?')[0].split('#')[0];
            nextUrlInput.value = baseUrl + '?success=true';
        }

        contactForm.addEventListener('submit', (e) => {
            // Frontend hCaptcha Validation
            if (typeof hcaptcha !== 'undefined') {
                const recaptchaResponse = hcaptcha.getResponse();
                if (recaptchaResponse.length === 0) {
                    // Prevent form submission
                    e.preventDefault();

                    // Show a quick visual error
                    const recaptchaWrapperDOM = document.querySelector('.recaptcha-wrapper');
                    if (recaptchaWrapperDOM) {
                        recaptchaWrapperDOM.style.border = '2px solid #ef4444';
                        recaptchaWrapperDOM.style.borderRadius = '8px';
                        recaptchaWrapperDOM.style.padding = '4px';

                        setTimeout(() => {
                            recaptchaWrapperDOM.style.border = 'none';
                            recaptchaWrapperDOM.style.padding = '0';
                        }, 3000);
                    }
                    alert("Please verify that you are human by checking the hCaptcha box.");
                    return false;
                }
            }

            // Obfuscate email to prevent HTML scraping
            const user = 'mahajanvedant12';
            const domain = 'gmail.com';
            contactForm.action = `https://formsubmit.co/${user}@${domain}`;

            // Save values to localStorage for the preview screen so they survive new tabs
            localStorage.setItem('contact_name', document.getElementById('name').value);
            localStorage.setItem('contact_email', document.getElementById('email').value);
            localStorage.setItem('contact_subject', document.getElementById('subject').value);
            localStorage.setItem('contact_message', document.getElementById('message').value);

            // Visually indicate submission is processing
            const btnSpan = submitBtn.querySelector('span');
            if (btnSpan) btnSpan.textContent = 'Sending...';
            submitBtn.style.opacity = '0.8';
        });
    }

    // 5. Success state handling
    // Some browsers or redirect hops strip or format query params unexpectedly.
    // Use a direct string inclusion check for maximum compatibility.
    if (window.location.search.includes('success=true')) {
        if (contactForm && document.querySelector('.form-header')) {
            contactForm.style.display = 'none';
            document.querySelector('.form-header').style.display = 'none';
        }

        const successMsg = document.getElementById('successMessage');
        const backBtn = document.getElementById('backBtn');
        const previewBtn = document.getElementById('previewBtn');
        const previewContainer = document.getElementById('previewContainer');
        const previewBackBtn = document.getElementById('previewBackBtn');

        if (successMsg) {
            // A tiny delay ensures the browser layout is ready before the CSS fadeIn animation triggers
            setTimeout(() => {
                successMsg.style.display = 'flex';
            }, 50);
        }

        // Handle "View Preview" button
        if (previewBtn && previewContainer && successMsg) {
            previewBtn.addEventListener('click', () => {
                successMsg.style.display = 'none';
                previewContainer.style.display = 'flex';

                // Populate preview values from localStorage
                document.getElementById('previewName').textContent = localStorage.getItem('contact_name') || 'N/A';
                document.getElementById('previewEmail').textContent = localStorage.getItem('contact_email') || 'N/A';
                document.getElementById('previewSubject').textContent = localStorage.getItem('contact_subject') || 'N/A';
                document.getElementById('previewMessage').textContent = localStorage.getItem('contact_message') || 'N/A';
            });
        }

        // Shared function to reset the form
        const resetForm = () => {
            if (successMsg) successMsg.style.display = 'none';
            if (previewContainer) previewContainer.style.display = 'none';

            contactForm.reset();
            contactForm.style.display = 'flex';
            const formHeader = document.querySelector('.form-header');
            if (formHeader) formHeader.style.display = 'block';

            if (submitBtn) {
                const btnSpan = submitBtn.querySelector('span');
                if (btnSpan) btnSpan.textContent = 'Send Message';
                submitBtn.style.opacity = '1';
            }

            // Clear storage
            localStorage.removeItem('contact_name');
            localStorage.removeItem('contact_email');
            localStorage.removeItem('contact_subject');
            localStorage.removeItem('contact_message');
        };

        if (backBtn && contactForm) {
            backBtn.addEventListener('click', resetForm);
        }

        if (previewBackBtn && contactForm) {
            previewBackBtn.addEventListener('click', resetForm);
        }

        // Clean up the URL to remove the ?success=true visually
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});
