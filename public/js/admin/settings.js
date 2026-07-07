let currentResetType = '';
let expectedCaptcha = '';

function generateCaptcha() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

function openResetModal(type) {
    currentResetType = type;
    expectedCaptcha = generateCaptcha();
    
    document.getElementById('captchaBox').textContent = expectedCaptcha;
    document.getElementById('captchaInput').value = '';
    document.getElementById('btnConfirmReset').disabled = true;
    
    if (type === 'user') {
        document.getElementById('modalTitle').textContent = 'Confirm User Site Reset';
        document.getElementById('modalDesc').textContent = 'Type the confirmation code below to clear all user testing data.';
    } else {
        document.getElementById('modalTitle').textContent = 'Confirm Admin Database Reset';
        document.getElementById('modalDesc').textContent = 'Type the confirmation code below to permanently delete backend data.';
    }
    
    document.getElementById('resetModal').classList.add('active');
}

function closeResetModal() {
    document.getElementById('resetModal').classList.remove('active');
    currentResetType = '';
    expectedCaptcha = '';
}

document.getElementById('captchaInput').addEventListener('input', function(e) {
    if (e.target.value === expectedCaptcha) {
        document.getElementById('btnConfirmReset').disabled = false;
    } else {
        document.getElementById('btnConfirmReset').disabled = true;
    }
});

document.getElementById('btnConfirmReset').addEventListener('click', function() {
    const btn = this;
    btn.textContent = 'Processing...';
    btn.disabled = true;

    if (currentResetType === 'user') {
        // Clear only user-facing keys, keep admin keys intact
        const keysToKeep = ['softhub_promoList', 'adminSidebarCollapsed'];
        const savedValues = {};
        keysToKeep.forEach(k => { const v = localStorage.getItem(k); if (v !== null) savedValues[k] = v; });
        localStorage.clear();
        keysToKeep.forEach(k => { if (savedValues[k] !== undefined) localStorage.setItem(k, savedValues[k]); });
        localStorage.setItem('userSiteCleared', 'true');
        setTimeout(() => {
            showToast('User Site Data cleared! Any user login will start fresh.', 'success');
            closeResetModal();
            btn.textContent = 'Confirm Reset';
        }, 800);
        
    } else if (currentResetType === 'admin') {
        // Send request to API to clear JSON files
        fetch('/api/reset-admin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                // Directly clear promo list — do not use a flag that may get wiped
                localStorage.removeItem('softhub_promoList');
                localStorage.removeItem('adminReset');
                showToast('Admin Database cleared! Software catalog and reviews are now empty.', 'success');
            } else {
                showToast('Error resetting admin database.', 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showToast('Error communicating with the server.', 'error');
        })
        .finally(() => {
            closeResetModal();
            btn.textContent = 'Confirm Reset';
        });
    }
});
