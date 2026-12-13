// lib/screens/citizen/notifications_screen.dart

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../l10n/app_localizations.dart';
import '../../providers/auth_provider.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../theme/app_theme.dart';
import '../auth/auth_widgets.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final localizations = AppLocalizations.of(context)!;

    return AuthSystemUi(
      child: Scaffold(
        backgroundColor: AppColors.primaryBg,
        body: Stack(
          children: [
            const Positioned.fill(child: _Backdrop()),
            if (auth.user == null)
              const Center(child: Text("Please login"))
            else
              StreamBuilder<QuerySnapshot>(
                stream: FirebaseFirestore.instance
                    .collection('notifications')
                    .where('userId', isEqualTo: auth.user!.uid)
                    .orderBy('createdAt', descending: true)
                    .snapshots(),
                builder: (context, snapshot) {
                  // 1. If there is an error (like missing index), show a message
                  if (snapshot.hasError) {
                    return Center(
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Text(
                          "Error loading notifications.\n${snapshot.error}",
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.red),
                        ),
                      ),
                    );
                  }

                  // 2. If it is still loading, show spinner
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }

                  // 3. If loaded but no data, show empty state
                  if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
                    return const Center(child: Text("No notifications yet."));
                  }

                  final docs = snapshot.data!.docs;

                  return Column(
                    children: [
                      _buildHero(context, docs.length),
                      Expanded(
                        child: docs.isEmpty
                            ? const Center(child: Text("No notifications yet."))
                            : ListView.builder(
                                padding: const EdgeInsets.all(20),
                                itemCount: docs.length,
                                itemBuilder: (context, index) {
                                  final data = docs[index].data() as Map<String, dynamic>;
                                  final isRead = data['isRead'] ?? false;
                                  
                                  // Parse timestamp to a readable string
                                  String timeText = "Just now";
                                  if (data['createdAt'] != null) {
                                    final ts = data['createdAt'] as Timestamp;
                                    final date = ts.toDate();
                                    timeText = "${date.hour}:${date.minute.toString().padLeft(2, '0')}";
                                  }

                                  return _NotificationCard(
                                    title: data['title'] ?? 'Notification',
                                    body: data['body'] ?? '',
                                    time: timeText,
                                    isRead: isRead,
                                    onTap: () async {
                                      if (!isRead) {
                                        await FirebaseFirestore.instance
                                            .collection('notifications')
                                            .doc(docs[index].id)
                                            .update({'isRead': true});
                                      }
                                    },
                                  );
                                },
                              ),
                      ),
                    ],
                  );
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildHero(BuildContext context, int total) {
    final top = MediaQuery.of(context).padding.top;
    return Container(
      width: double.infinity,
      padding: EdgeInsets.fromLTRB(20, top + 20, 20, 20),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [AuthColors.emerald900, AuthColors.emerald700],
        ),
        borderRadius: BorderRadius.vertical(bottom: Radius.circular(36)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const AuthHeroChip(
            icon: Icons.notifications_active_rounded,
            label: 'UPDATES',
          ),
          const SizedBox(height: 12),
          Text(
            'Notifications',
            style: AppTextStyles.h1.copyWith(color: Colors.white, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 4),
          Text(
            'You have $total total updates.',
            style: AppTextStyles.body.copyWith(color: Colors.white70),
          ),
        ],
      ),
    );
  }
}

class _NotificationCard extends StatelessWidget {
  final String title;
  final String body;
  final String time;
  final bool isRead;
  final VoidCallback onTap;

  const _NotificationCard({
    required this.title,
    required this.body,
    required this.time,
    required this.isRead,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final tone = isRead ? AppColors.slate200 : AppColors.primary;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isRead ? Colors.white : AppColors.primaryBg,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: tone),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(
              isRead ? Icons.notifications_none : Icons.notifications_active,
              color: tone,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTextStyles.titleMedium.copyWith(
                      fontWeight: isRead ? FontWeight.w600 : FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(body, style: AppTextStyles.bodySmall),
                  const SizedBox(height: 6),
                  Text(time, style: AppTextStyles.caption.copyWith(color: AppColors.slate400)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Backdrop extends StatelessWidget {
  const _Backdrop();
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [AppColors.primaryBg, AppColors.slate50],
        ),
      ),
    );
  }
}