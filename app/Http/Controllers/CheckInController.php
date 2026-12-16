<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\CheckInService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class CheckInController extends Controller
{
    public function __construct(
        protected CheckInService $checkInService
    ) {}

    /**
     * Scanner Web App View (/checkin)
     */
    public function index(): View
    {
        $user = Auth::user();
        $canScan = $this->userCanScan($user);
        $stats = $this->checkInService->getLiveStats($canScan ? $user : null);

        return view('checkin.scanner', [
            'stats' => $stats,
            'user' => $user,
            'canScan' => $canScan,
        ]);
    }

    /**
     * Authenticate Admin / Registration Desk / Check-in Staff for Gate Scanner
     */
    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($credentials, true)) {
            return back()
                ->withInput($request->only('email'))
                ->withErrors(['email' => 'Invalid staff email or password.']);
        }

        $request->session()->regenerate();
        $user = Auth::user();

        if (!$this->userCanScan($user)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()
                ->withInput($request->only('email'))
                ->withErrors(['email' => 'This account does not have gate scanner permission.']);
        }

        return redirect()->route('checkin.index');
    }

    /**
     * Sign out from Gate Scanner session
     */
    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('checkin.index');
    }

    /**
     * Process Scan Request (Authenticated Staff / Admin only)
     */
    public function scan(Request $request): JsonResponse
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json([
                'result' => 'unauthorized',
                'status' => 'LOGIN REQUIRED',
                'message' => 'Please sign in with your Staff or Admin account before scanning passes.',
            ], 401);
        }

        if (!$this->userCanScan($user)) {
            return response()->json([
                'result' => 'forbidden',
                'status' => 'ACCESS DENIED',
                'message' => 'Your account is not authorized for gate check-in scanning.',
            ], 403);
        }

        $request->validate([
            'qr_code' => 'required|string',
            'device' => 'nullable|string|max:100',
            'gate_hall' => 'nullable|string|max:100',
        ]);

        $result = $this->checkInService->processScan(
            $request->input('qr_code'),
            $user,
            $request->input('device', substr((string) $request->userAgent(), 0, 95) ?: 'Gate Camera Scanner'),
            $request->input('gate_hall', 'Main Gate')
        );

        $result['live_stats'] = $this->checkInService->getLiveStats($user);

        return response()->json($result);
    }

    /**
     * Real-time Scanner Stats (API)
     */
    public function stats(): JsonResponse
    {
        $user = Auth::user();
        if (!$user || !$this->userCanScan($user)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        return response()->json($this->checkInService->getLiveStats($user));
    }

    protected function userCanScan(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Super Admin', 'Registration Desk', 'Check-in Staff'])
            || $user->can('use-checkin-scanner')
            || $user->id === 1;
    }
}
