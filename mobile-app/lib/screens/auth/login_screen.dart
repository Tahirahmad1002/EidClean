import 'package:flutter/material.dart';
import '../../theme/app_colors.dart';
import 'citizen_login_screen.dart';
import 'driver_login_screen.dart';
import '../../l10n/app_localizations.dart'; // Adjust path if needed
import '../../main.dart'; // Import main to access setLocale

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool _isDriverTab = false;

  void _onRoleChanged(bool isDriver) {
    setState(() => _isDriverTab = isDriver);
  }

  @override
  Widget build(BuildContext context) {
    final localizations = AppLocalizations.of(context)!;
    
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 260),
            switchInCurve: Curves.easeOutCubic,
            switchOutCurve: Curves.easeIn,
            transitionBuilder: (child, animation) =>
                FadeTransition(opacity: animation, child: child),
            child: _isDriverTab
                ? DriverLoginScreen(
                    key: const ValueKey('driver'),
                    onRoleChanged: _onRoleChanged,
                  )
                : CitizenLoginScreen(
                    key: const ValueKey('citizen'),
                    onRoleChanged: _onRoleChanged,
                  ),
          ),
          // Floating Language Toggle
          Positioned(
            top: MediaQuery.of(context).padding.top + 16,
            right: 16,
            child: GestureDetector(
              onTap: () {
                final newLang = Localizations.localeOf(context).languageCode == 'en' ? 'ur' : 'en';
                EidCleanApp.setLocale(context, Locale(newLang));
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 10,
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    const Icon(Icons.language, size: 16, color: AppColors.primaryDark),
                    const SizedBox(width: 4),
                    Text(
                      Localizations.localeOf(context).languageCode == 'en' ? 'اردو' : 'English',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}