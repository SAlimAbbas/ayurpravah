<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>AYURPRAVAH 2027 — On-Site Check-in Scanner</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/html5-qrcode" type="text/javascript"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        body { background-color: #121E06; color: #F7F5EC; font-family: system-ui, -apple-system, sans-serif; }
        .ayur-green { background-color: #164a08; }
    </style>
</head>
<body class="min-h-screen flex flex-col justify-between p-4 max-w-md mx-auto select-none">

    <!-- Header & Brand -->
    <header class="text-center pt-2 pb-4 border-b border-[#164a08]">
        <div class="text-[11px] uppercase tracking-widest text-[#B89A4A] font-bold">On-Site Gate Control</div>
        <h1 class="text-xl font-bold tracking-wide text-white mt-0.5">AYURPRAVAH 2027</h1>
        <div class="text-xs text-[#8C9E78]">आयुर प्रवाह • Rapid QR Scanner</div>

        @if($canScan)
            <!-- Live Counters -->
            <div class="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-[#23380B]">
                <div class="bg-[#1C2C0B] rounded-lg p-2 text-center">
                    <div class="text-[10px] uppercase text-[#8C9E78]">Paid</div>
                    <div id="statTotal" class="text-base font-bold text-white">{{ $stats['total_paid'] }}</div>
                </div>
                <div class="bg-[#243B0E] rounded-lg p-2 text-center border border-[#B89A4A]/30">
                    <div class="text-[10px] uppercase text-[#B89A4A]">Checked In</div>
                    <div id="statCheckedIn" class="text-base font-bold text-emerald-400">{{ $stats['checked_in'] }}</div>
                </div>
                <div class="bg-[#1C2C0B] rounded-lg p-2 text-center">
                    <div class="text-[10px] uppercase text-[#8C9E78]">Remaining</div>
                    <div id="statRemaining" class="text-base font-bold text-amber-300">{{ $stats['remaining'] }}</div>
                </div>
                <div class="bg-[#1C2C0B] rounded-lg p-2 text-center border border-sky-500/20">
                    <div class="text-[10px] uppercase text-sky-300">My Scans</div>
                    <div id="statMyScans" class="text-base font-bold text-sky-300">{{ $stats['my_scans_today'] }}</div>
                </div>
            </div>
        @endif
    </header>

    @if(!$canScan)
        <!-- Authenticated Staff Sign-In Gate -->
        <main class="my-auto py-6">
            <div class="bg-[#1A2909] border border-[#B89A4A]/40 rounded-2xl p-6 shadow-2xl space-y-4">
                <div class="text-center">
                    <div class="text-xs uppercase tracking-widest text-[#B89A4A] font-bold">Staff Authentication Required</div>
                    <h2 class="text-lg font-bold text-white mt-1">Sign In to Gate Scanner</h2>
                    <p class="text-xs text-[#8C9E78] mt-1 leading-relaxed">
                        Sign in with your Check-in Staff, Registration Desk, or Admin account so every QR scan is verified and logged to your user record.
                    </p>
                </div>

                @if($errors->any())
                    <div class="p-3 rounded-xl bg-rose-900/60 border border-rose-500/40 text-xs text-rose-200">
                        {{ $errors->first() }}
                    </div>
                @endif

                <form method="POST" action="{{ route('checkin.login') }}" class="space-y-3.5">
                    @csrf
                    <div>
                        <label class="block text-xs font-semibold text-[#ECE7D6] mb-1">Staff Email</label>
                        <input type="email" name="email" value="{{ old('email') }}" required autofocus
                               placeholder="checkin@ayurpravah.org"
                               class="w-full bg-[#121E06] border border-[#2C470D] text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#B89A4A]">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-[#ECE7D6] mb-1">Password</label>
                        <input type="password" name="password" required
                               placeholder="••••••••••••"
                               class="w-full bg-[#121E06] border border-[#2C470D] text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#B89A4A]">
                    </div>
                    <button type="submit"
                            class="w-full ayur-green text-white font-bold text-sm py-3 rounded-xl border border-[#B89A4A]/40 hover:brightness-110 transition cursor-pointer inline-flex items-center justify-center gap-2">
                        <span>SIGN IN &amp; START SCANNER</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </form>

                <div class="pt-2 border-t border-[#23380B] text-[11px] text-[#8C9E78] text-center">
                    Admins & Registration Desk staff logged into <a href="/admin" class="text-[#B89A4A] underline">/admin</a> are authenticated automatically.
                </div>
            </div>
        </main>
    @else
        <!-- Main Scanner Region -->
        <main class="my-auto py-4 space-y-4">
            <!-- Gate Selector -->
            <div class="flex items-center justify-between gap-2 bg-[#1C2C0B] px-3 py-2 rounded-xl border border-[#23380B]">
                <span class="text-[11px] uppercase tracking-wider text-[#B89A4A] font-semibold">Gate / Desk</span>
                <select id="gateSelect" class="bg-[#121E06] text-xs text-white border border-[#2C470D] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#B89A4A]">
                    <option value="Main Gate">Main Gate (IIT Delhi)</option>
                    <option value="Hall A — Auditorium">Hall A — Auditorium</option>
                    <option value="VIP & Speakers Lounge">VIP & Speakers Lounge</option>
                    <option value="Registration Desk">Registration Desk</option>
                    <option value="Expo Pavilion">Expo Pavilion</option>
                </select>
            </div>

            <!-- Result Overlay Banner -->
            <div id="resultCard" class="hidden rounded-xl p-5 text-center transition-all duration-300 shadow-2xl">
                <div id="resultIcon" class="text-4xl mb-2"></div>
                <div id="resultTitle" class="text-2xl font-extrabold uppercase tracking-wide"></div>
                <div id="resultMessage" class="text-sm mt-1 opacity-90"></div>
                <div id="scanMeta" class="text-xs font-mono mt-2 opacity-90"></div>

                <div id="delegateCard" class="hidden mt-4 pt-4 border-t border-black/20 text-left bg-black/20 rounded-lg p-3">
                    <div id="delName" class="font-bold text-base text-white"></div>
                    <div id="delTier" class="text-xs font-semibold text-[#B89A4A] uppercase tracking-wider mt-0.5"></div>
                    <div id="delOrg" class="text-xs text-neutral-200 mt-1"></div>
                    <div id="delRef" class="text-[10px] font-mono opacity-75 mt-2"></div>
                </div>

                <button onclick="resumeScanning()" class="mt-4 px-4 py-2 rounded-lg bg-black/40 text-xs font-bold uppercase tracking-wider hover:bg-black/60 transition cursor-pointer inline-flex items-center gap-1.5">
                    <span>Scan Next Attendee</span>
                    <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </button>
            </div>

            <!-- Camera Scanner Element -->
            <div id="scannerBox" class="relative rounded-2xl overflow-hidden border-2 border-[#B89A4A] shadow-lg bg-black">
                <div id="reader" class="w-full"></div>
                <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div class="w-48 h-48 border-2 border-dashed border-[#B89A4A] rounded-xl opacity-60"></div>
                </div>
            </div>

            <!-- Manual Lookup Option -->
            <div>
                <div class="flex gap-2">
                    <input type="text" id="manualInput" placeholder="Enter Ref (AP27-...), Pass ID, Email or Phone"
                           onkeydown="if(event.key==='Enter'){event.preventDefault();handleManualSearch();}"
                           class="flex-1 bg-[#1C2C0B] border border-[#164a08] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#B89A4A]">
                    <button onclick="handleManualSearch()" class="ayur-green text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 active:scale-95 transition cursor-pointer">
                        Verify
                    </button>
                </div>
            </div>

            <!-- Live Audit Feed -->
            <div class="bg-[#1A2909] rounded-xl p-3 border border-[#23380B]">
                <div class="flex justify-between items-center text-[11px] uppercase tracking-wider text-[#B89A4A] font-bold mb-2">
                    <span>Recent Gate Scan Audit</span>
                    <span id="totalScansLogged">{{ $stats['total_scans_logged'] }} logged</span>
                </div>
                <div id="recentScansList" class="space-y-1.5 text-xs max-h-36 overflow-y-auto">
                    @forelse($stats['recent_scans'] as $scan)
                        <div class="flex items-center justify-between bg-[#121E06] px-2.5 py-1.5 rounded-lg">
                            <div class="min-w-0 pr-2">
                                <div class="text-white font-medium truncate">{{ $scan['name'] }}</div>
                                <div class="text-[10px] text-[#8C9E78]">{{ $scan['reference'] }} · by {{ $scan['staff'] }} · {{ $scan['gate_hall'] }}</div>
                            </div>
                            <span class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase {{ $scan['result'] === 'ok' ? 'bg-emerald-900 text-emerald-300' : ($scan['result'] === 'duplicate' ? 'bg-amber-900 text-amber-300' : 'bg-rose-900 text-rose-300') }}">
                                {{ $scan['result'] }}
                            </span>
                        </div>
                    @empty
                        <div class="text-[#8C9E78] text-center py-2">No scans recorded yet.</div>
                    @endforelse
                </div>
            </div>
        </main>
    @endif

    <!-- Footer Controls -->
    <footer class="pt-2 pb-1 border-t border-[#164a08] flex justify-between items-center text-xs text-[#8C9E78]">
        <div>
            Staff: <span class="text-white font-medium">{{ $user?->name ?? 'Not signed in' }}</span>
        </div>
        <div class="flex items-center gap-3">
            @if($user && $user->hasAnyRole(['Super Admin', 'Registration Desk', 'Finance']))
                <a href="/admin/check-ins" class="hover:text-white underline">Scan Audit</a>
                <a href="/admin" class="hover:text-white underline inline-flex items-center gap-1">
                    <span>Admin Panel</span>
                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                </a>
            @endif
            @if($user)
                <form method="POST" action="{{ route('checkin.logout') }}" class="inline">
                    @csrf
                    <button type="submit" class="text-amber-300 hover:text-white underline cursor-pointer">Sign Out</button>
                </form>
            @endif
        </div>
    </footer>

    @if($canScan)
    <!-- Audio Synthesis & Scanner Engine -->
    <script>
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        function playBeep(success) {
            if (!audioCtx) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            if (success) {
                osc.frequency.setValueAtTime(880, audioCtx.currentTime);
                osc.frequency.setValueAtTime(1174, audioCtx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.25);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.25);
            } else {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(220, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.4);
            }
        }

        let html5QrCode = null;
        let isProcessing = false;
        let resetTimer = null;

        function startScanner() {
            html5QrCode = new Html5Qrcode("reader");
            const config = { fps: 15, qrbox: { width: 250, height: 250 } };

            html5QrCode.start(
                { facingMode: "environment" },
                config,
                onScanSuccess
            ).catch(err => {
                console.warn("Camera start warning:", err);
            });
        }

        async function verifyCode(code) {
            if (isProcessing) return;
            isProcessing = true;

            const gateHall = document.getElementById('gateSelect')?.value || 'Main Gate';

            try {
                const response = await fetch('{{ route("checkin.scan") }}', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        qr_code: code,
                        gate_hall: gateHall,
                        device: navigator.userAgent.slice(0, 80)
                    })
                });

                const data = await response.json();
                showResult(data);
            } catch (err) {
                showResult({
                    result: 'invalid',
                    status: 'ERROR',
                    message: 'Network error or server unreachable.'
                });
            }
        }

        function onScanSuccess(decodedText) {
            verifyCode(decodedText);
        }

        function handleManualSearch() {
            const input = document.getElementById('manualInput');
            if (input.value.trim()) {
                verifyCode(input.value.trim());
                input.value = '';
            }
        }

        function renderRecentScans(scans) {
            const list = document.getElementById('recentScansList');
            if (!list || !Array.isArray(scans)) return;
            if (scans.length === 0) {
                list.innerHTML = '<div class="text-[#8C9E78] text-center py-2">No scans recorded yet.</div>';
                return;
            }

            list.innerHTML = scans.map(s => {
                const badge = s.result === 'ok'
                    ? 'bg-emerald-900 text-emerald-300'
                    : (s.result === 'duplicate' ? 'bg-amber-900 text-amber-300' : 'bg-rose-900 text-rose-300');
                return `<div class="flex items-center justify-between bg-[#121E06] px-2.5 py-1.5 rounded-lg">
                    <div class="min-w-0 pr-2">
                        <div class="text-white font-medium truncate">${s.name || 'Unknown'}</div>
                        <div class="text-[10px] text-[#8C9E78]">${s.reference || ''} · by ${s.staff || 'Gate'} · ${s.gate_hall || ''}</div>
                    </div>
                    <span class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badge}">${s.result}</span>
                </div>`;
            }).join('');
        }

        function showResult(data) {
            const card = document.getElementById('resultCard');
            const icon = document.getElementById('resultIcon');
            const title = document.getElementById('resultTitle');
            const msg = document.getElementById('resultMessage');
            const scanMeta = document.getElementById('scanMeta');
            const delCard = document.getElementById('delegateCard');

            card.className = "rounded-xl p-5 mb-4 text-center transition-all duration-300 shadow-2xl block ";

            if (data.result === 'ok') {
                playBeep(true);
                card.classList.add('bg-emerald-700', 'text-white');
                icon.innerHTML = '<i data-lucide="check-circle-2" class="w-10 h-10 mx-auto"></i>';
                title.innerText = 'ENTRY VERIFIED';
            } else if (data.result === 'duplicate') {
                playBeep(false);
                card.classList.add('bg-amber-600', 'text-white');
                icon.innerHTML = '<i data-lucide="alert-triangle" class="w-10 h-10 mx-auto"></i>';
                title.innerText = 'DUPLICATE SCAN';
            } else {
                playBeep(false);
                card.classList.add('bg-rose-700', 'text-white');
                icon.innerHTML = '<i data-lucide="shield-x" class="w-10 h-10 mx-auto"></i>';
                title.innerText = data.status || 'ACCESS DENIED';
            }
            if (window.lucide) window.lucide.createIcons();

            msg.innerText = data.message || '';
            scanMeta.innerText = data.scan_count
                ? `Scan #${data.scan_count} · Verified by ${data.scanned_by || 'Staff'}`
                : '';

            if (data.ticket) {
                delCard.classList.remove('hidden');
                document.getElementById('delName').innerText = data.ticket.name;
                document.getElementById('delTier').innerText = data.ticket.tier;
                document.getElementById('delOrg').innerText = `${data.ticket.organisation} (${data.ticket.city || ''})`;
                document.getElementById('delRef').innerText = `Ref: ${data.ticket.reference} · ID: ${data.ticket.code}`;
            } else {
                delCard.classList.add('hidden');
            }

            if (data.live_stats) {
                document.getElementById('statTotal').innerText = data.live_stats.total_paid;
                document.getElementById('statCheckedIn').innerText = data.live_stats.checked_in;
                document.getElementById('statRemaining').innerText = data.live_stats.remaining;
                document.getElementById('statMyScans').innerText = data.live_stats.my_scans_today ?? 0;
                const logCount = document.getElementById('totalScansLogged');
                if (logCount) logCount.innerText = `${data.live_stats.total_scans_logged ?? 0} logged`;
                renderRecentScans(data.live_stats.recent_scans);
            }

            clearTimeout(resetTimer);
            resetTimer = setTimeout(resumeScanning, 4500);
        }

        function resumeScanning() {
            clearTimeout(resetTimer);
            document.getElementById('resultCard').classList.add('hidden');
            isProcessing = false;
        }

        window.addEventListener('DOMContentLoaded', () => {
            startScanner();
        });
    </script>
    @endif
    <script>
        if (window.lucide) window.lucide.createIcons();
    </script>
</body>
</html>
