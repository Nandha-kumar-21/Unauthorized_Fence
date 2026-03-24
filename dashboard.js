document.addEventListener('DOMContentLoaded', () => {

    // --- UI Elements ---
    const valVoltage = document.getElementById('val-voltage');
    const valCurrent = document.getElementById('val-current');
    const valPower = document.getElementById('val-power');
    const valGps = document.getElementById('val-gps');

    const statusCircle = document.getElementById('status-circle');
    const statusText = document.getElementById('status-text');
    const statusIconInner = document.getElementById('status-icon-inner');
    const radarPulse = document.getElementById('radar-pulse');

    const voltageCard = document.getElementById('voltage-card');
    const voltIconNormal = document.getElementById('voltage-icon-normal');
    const voltIconWarning = document.getElementById('voltage-icon-warning');

    const simulateBtn = document.getElementById('simulate-breach-btn');
    const fenceModeBtn = document.getElementById('fence-mode-btn');
    const downloadBtn = document.getElementById('download-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const alertPopup = document.getElementById('alert-popup'); // Keep for generic alerts
    const alertText = document.getElementById('alert-text');

    // Auth Check
    const userRole = sessionStorage.getItem('fenceAuthRole') || 'user'; // Default to user if direct access

    if (userRole !== 'admin') {
        // Hide admin controls for non-admin users
        if (refreshBtn) refreshBtn.style.display = 'none';
        if (downloadBtn) downloadBtn.style.display = 'none';
        if (simulateBtn) simulateBtn.style.display = 'none';
        if (fenceModeBtn) fenceModeBtn.style.display = 'none';
    }

    // Alert Modal Elements
    const voltAlertModal = document.getElementById('voltage-alert-modal');
    const alertVoltageVal = document.getElementById('alert-voltage-val');
    const btnAckAlert = document.getElementById('btn-ack-alert');
    const btnCloseAlert = document.getElementById('btn-close-alert');
    const alarmSound = document.getElementById('alarm-sound');

    // Alert values
    const alertGpsVal = document.getElementById('alert-gps-val');

    // --- State Variables ---
    let isBreach = false;
    let modalActive = false;
    let alertAcknowledged = false;
    let baseVoltage = 18.33;
    let baseCurrent = 1.75;
    const VOLT_MAX = 20;

    // Chart Data Arrays
    const maxDataPoints = 20;
    const labels = Array.from({ length: maxDataPoints }, (_, i) => '');
    const voltageData = Array.from({ length: maxDataPoints }, () => baseVoltage + (Math.random() * 0.4 - 0.2));
    const currentData = Array.from({ length: maxDataPoints }, () => baseCurrent + (Math.random() * 0.1 - 0.05));

    // --- Chart.js Initialization ---
    Chart.defaults.color = 'rgba(159, 200, 176, 0.6)'; // Matching new secondary text
    Chart.defaults.font.family = "'JetBrains Mono', monospace";

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15, 5, 5, 0.9)',
                titleColor: '#DC143C',
                bodyColor: '#fff',
                borderColor: 'rgba(220, 20, 60, 0.3)',
                borderWidth: 1
            }
        },
        scales: {
            x: {
                display: false,
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.03)',
                    drawBorder: false
                },
                border: { dash: [5, 5] },
                ticks: { padding: 10 }
            }
        },
        elements: {
            line: {
                tension: 0.4, // Smooth curves
                borderWidth: 2
            },
            point: {
                radius: 0,
                hitRadius: 10,
                hoverRadius: 5,
                backgroundColor: '#FF3333'
            }
        },
        animation: {
            duration: 1500,
            easing: 'easeOutQuart'
        }
    };

    // --- Initialize Charts ---

    // Voltage Chart (Electric Blue)
    const ctxVolt = document.getElementById('voltageChart').getContext('2d');
    const gradVolt = ctxVolt.createLinearGradient(0, 0, 0, 400);
    gradVolt.addColorStop(0, 'rgba(220, 20, 60, 0.3)');
    gradVolt.addColorStop(1, 'rgba(220, 20, 60, 0.0)');

    const voltageChart = new Chart(ctxVolt, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Voltage (V)',
                data: [...voltageData], // Initial data clone
                borderColor: '#DC143C',
                backgroundColor: gradVolt,
                fill: true
            }]
        },
        options: {
            ...commonOptions,
            scales: { ...commonOptions.scales, y: { ...commonOptions.scales.y, min: 10, max: 25 } }
        }
    });

    // Current Chart (Secondary Accent)
    const ctxCurr = document.getElementById('currentChart').getContext('2d');
    const gradCurr = ctxCurr.createLinearGradient(0, 0, 0, 400);
    gradCurr.addColorStop(0, 'rgba(178, 34, 34, 0.3)');
    gradCurr.addColorStop(1, 'rgba(178, 34, 34, 0.0)');

    const currentChart = new Chart(ctxCurr, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Current (A)',
                data: [...currentData],
                borderColor: '#B22222',
                backgroundColor: gradCurr,
                fill: true
            }]
        },
        options: {
            ...commonOptions,
            scales: { ...commonOptions.scales, y: { ...commonOptions.scales.y, min: 0, max: 3 } }
        }
    });

    // Disable intro animation for real-time streaming after load
    setTimeout(() => {
        voltageChart.options.animation = false;
        currentChart.options.animation = false;
    }, 1500);


    // --- Data Update Logic ---
    function triggerPulse(element) {
        // Remove and re-add class to trigger CSS animation
        element.classList.remove('val-pulse');
        void element.offsetWidth; // trigger reflow
        element.classList.add('val-pulse');
    }

    function updateData() {
        if (isBreach) {
            // Simulated breach readings
            baseVoltage = Math.random() * 5 + 2; // Drops heavily
            baseCurrent = Math.random() * 1 + 3; // Spikes
        } else {
            // Normal readings
            baseVoltage = 18.33 + (Math.random() * 0.4 - 0.2);
            baseCurrent = 1.75 + (Math.random() * 0.1 - 0.05);
        }

        const power = baseVoltage * baseCurrent;

        // Update Text
        valVoltage.textContent = baseVoltage.toFixed(2);
        valCurrent.textContent = baseCurrent.toFixed(2);
        valPower.textContent = power.toFixed(2);

        // Pulse Animation on update
        if (Math.random() > 0.5) triggerPulse(valVoltage);
        if (Math.random() > 0.5) triggerPulse(valCurrent);
        if (Math.random() > 0.5) triggerPulse(valPower);

        // Check Voltage Threshold (strictly > 20V)
        if (baseVoltage > VOLT_MAX) {
            // Trigger alert if not already acknowledged
            if (!alertAcknowledged && !modalActive) {
                triggerVoltageAlert();
            }
        } else {
            // Voltage returned to safe levels
            // Reset acknowledged flag so it can trigger again on next breach
            if (alertAcknowledged) {
                alertAcknowledged = false;
            }
        }

        // Update Charts
        voltageData.push(baseVoltage);
        voltageData.shift();
        voltageChart.update();

        currentData.push(baseCurrent);
        currentData.shift();
        currentChart.update();
    }

    // Update internal
    const dataInterval = setInterval(updateData, 1000);

    // Initial GPS calculation text simulation
    let currentLat = '34.0522';
    let currentLng = '-118.2437';
    setTimeout(() => {
        valGps.innerHTML = `LAT: ${currentLat}<br>LNG: ${currentLng}`;
        triggerPulse(valGps);
    }, 2000);

    // --- Interaction Handlers ---

    function showAlert(msg, isSuccess = false) {
        alertText.textContent = msg;
        alertPopup.className = `alert-popup show ${isSuccess ? 'success' : ''}`;

        setTimeout(() => {
            alertPopup.classList.remove('show');
        }, 3000);
    }

    // Ripple effect helper
    function applyRipple(e, btn) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2;

        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.width = ripple.style.height = `${Math.max(rect.width, rect.height)}px`;
        ripple.style.transform = 'translate(-50%, -50%) scale(0)';

        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    // Alert Handlers
    function triggerVoltageAlert() {
        modalActive = true;

        // Show Modal
        voltAlertModal.classList.add('active');
        alertVoltageVal.textContent = baseVoltage.toFixed(2) + ' V';
        alertGpsVal.innerHTML = `Latitude: ${currentLat}<br>Longitude: ${currentLng}`;

        // Play Sound
        alarmSound.currentTime = 0;
        alarmSound.play().catch(e => console.log('Audio play prevented by browser policy:', e));

        // Update UI State
        statusCircle.className = 'status-circle breach';
        statusText.className = 'status-text breach';
        statusText.textContent = 'BREACH DETECTED';
        statusIconInner.style.color = '#ff4444';

        // Voltage Card Red styling
        voltageCard.style.borderColor = '#ff4444';
        voltageCard.style.boxShadow = '0 0 15px rgba(255, 68, 68, 0.4)';
        valVoltage.style.color = '#ff4444';
        voltIconNormal.style.display = 'none';
        voltIconWarning.style.display = 'inline-block';

        // Temporarily change chart line
        voltageChart.data.datasets[0].borderColor = '#ff4444';
        voltageChart.update();
    }

    function closeVoltageAlert(e) {
        if (e) applyRipple(e, e.target);

        modalActive = false;
        alertAcknowledged = true;
        voltAlertModal.classList.remove('active');
        alarmSound.pause();
        alarmSound.currentTime = 0;

        // Reset UI if not globally breached via simulate button
        if (!isBreach) {
            statusCircle.className = 'status-circle active';
            statusText.className = 'status-text active';
            statusText.textContent = 'ACTIVE';
            statusIconInner.style.color = 'var(--bg-color)';

            // Normalize Voltage Card styling
            voltageCard.style.borderColor = '';
            voltageCard.style.boxShadow = '';
            valVoltage.style.color = '';
            voltIconNormal.style.display = 'inline-block';
            voltIconWarning.style.display = 'none';

            // Restore chart line
            voltageChart.data.datasets[0].borderColor = '#DC143C';
            voltageChart.update();
        }
    }

    btnCloseAlert.addEventListener('click', closeVoltageAlert);

    if (fenceModeBtn) {
        let isFenceOn = true;
        fenceModeBtn.addEventListener('click', (e) => {
            applyRipple(e, fenceModeBtn);
            isFenceOn = !isFenceOn;

            if (isFenceOn) {
                fenceModeBtn.innerHTML = '<i class="fas fa-power-off"></i> Fence Mode: ON';
                fenceModeBtn.style.borderColor = 'rgba(220, 20, 60, 0.5)';
                fenceModeBtn.style.color = '#fff';
                showAlert('Fence Mode: ACTIVATED', true);
            } else {
                fenceModeBtn.innerHTML = '<i class="fas fa-power-off"></i> Fence Mode: OFF';
                fenceModeBtn.style.borderColor = '#ff4444';
                fenceModeBtn.style.color = '#ff4444';
                showAlert('Fence Mode: DEACTIVATED');
            }
        });
    }

    if (simulateBtn) {
        simulateBtn.addEventListener('click', (e) => {
            applyRipple(e, simulateBtn);
            isBreach = !isBreach;

            if (isBreach) {
                statusCircle.className = 'status-circle breach';
                statusText.className = 'status-text breach';
                statusText.textContent = 'BREACH DETECTED';
                simulateBtn.textContent = 'RESET SYSTEM';
                statusIconInner.style.color = '#ff4444';

                // Alert overrides
                voltageCard.style.borderColor = '#ff4444';
                voltageCard.style.boxShadow = '0 0 15px rgba(255, 68, 68, 0.4)';
                valVoltage.style.color = '#ff4444';
                voltIconNormal.style.display = 'none';
                voltIconWarning.style.display = 'inline-block';
                voltageChart.data.datasets[0].borderColor = '#ff4444';
                voltageChart.update();

                // Notification
                showAlert('CRITICAL: FENCE BREACH DETECTED!');
            } else {
                statusCircle.className = 'status-circle active';
                statusText.className = 'status-text active';
                statusText.textContent = 'ACTIVE';
                simulateBtn.textContent = 'SIMULATE BREACH';
                statusIconInner.style.color = 'var(--bg-color)';

                // Force reset of voltage specific UI
                voltageCard.style.borderColor = '';
                voltageCard.style.boxShadow = '';
                valVoltage.style.color = '';
                voltIconNormal.style.display = 'inline-block';
                voltIconWarning.style.display = 'none';
                voltageChart.data.datasets[0].borderColor = '#DC143C';
                voltageChart.update();

                // Notification
                showAlert('System restored to normal operating conditions.', true);
            }

            updateData(); // Force immediate update
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', (e) => {
            applyRipple(e, refreshBtn);
            updateData();
            const icon = refreshBtn.querySelector('i');
            icon.style.transition = 'transform 0.5s ease';
            icon.style.transform = `rotate(360deg)`;
            setTimeout(() => {
                icon.style.transition = 'none';
                icon.style.transform = 'rotate(0deg)';
            }, 500);
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', (e) => {
            applyRipple(e, downloadBtn);
            // Simulate CSV Download
            const csvContent = "data:text/csv;charset=utf-8,Timestamp,Voltage,Current,Power\n"
                + new Date().toISOString() + "," + valVoltage.textContent + "," + valCurrent.textContent + "," + valPower.textContent;

            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "fence_log_" + new Date().getTime() + ".csv");
            document.body.appendChild(link); // Required for FF
            link.click();
            document.body.removeChild(link);

            showAlert('Data log downloaded successfully.', true);
        });
    }

    logoutBtn.addEventListener('click', (e) => {
        applyRipple(e, logoutBtn);
        document.body.style.transition = 'opacity 0.4s ease';
        document.body.style.opacity = '0';
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 400);
    });
});
