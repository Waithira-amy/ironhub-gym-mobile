import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, styles } from '../theme/styles';

export default function HubView({ ctrl }) {
  if (!ctrl.dashboard) return null;

  return (
    <>
      <Text style={styles.pageHeading}>Member Hub</Text>
      <View style={styles.heroBanner}>
        <View style={styles.yellowBadge}>
          <Text style={styles.yellowBadgeText}>{ctrl.user.role}</Text>
        </View>
        <Text style={styles.heroTitle}>
          {ctrl.dashboard.membership ? ctrl.dashboard.membership.plan_name : 'No Active Membership'}
        </Text>
        <Text style={styles.heroSub}>
          {ctrl.dashboard.membership
            ? `Valid until ${ctrl.dashboard.membership.expires_at.slice(0, 10)}`
            : 'Activate a pass in the Gym tab'}
        </Text>
      </View>

      {/* My Saved Workout Routines */}
      <Text style={styles.subHeading}>My Saved Routines ({ctrl.savedRoutines.length})</Text>
      {ctrl.savedRoutines.length === 0 ? (
        <View style={styles.listCard}>
          <Text style={styles.mutedSmall}>
            No custom routines saved yet. Open any Fitness Connect Group to create and save one here.
          </Text>
        </View>
      ) : (
        ctrl.savedRoutines.map((r) => (
          <View
            key={r.id}
            style={[styles.listCard, { borderLeftWidth: 4, borderLeftColor: COLORS.PRIMARY }]}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="bookmark" size={13} color={COLORS.PRIMARY} />
                <Text style={styles.goalTagText}>{r.groupName}</Text>
              </View>
            </View>
            <Text style={[styles.mutedSmall, { marginTop: 6 }]}>{r.routine_body}</Text>
          </View>
        ))
      )}

      <Text style={styles.subHeading}>Booked Classes ({ctrl.dashboard.bookedClasses.length})</Text>
      {ctrl.dashboard.bookedClasses.map((c) => (
        <View key={c.id} style={styles.listCard}>
          <Text style={styles.cardTitle}>{c.title}</Text>
          <Text style={styles.mutedSmall}>
            {c.schedule_time} • {c.trainer_name}
          </Text>
        </View>
      ))}

      <Text style={styles.subHeading}>Joined Fitness CGs ({ctrl.dashboard.joinedGroups.length})</Text>
      {ctrl.dashboard.joinedGroups.map((g) => (
        <View key={g.id} style={styles.listCard}>
          <Text style={styles.cardTitle}>{g.name}</Text>
          <Text style={styles.goalTagText}>{g.goal_tag}</Text>
        </View>
      ))}

      <Text style={styles.subHeading}>Order History ({ctrl.dashboard.orders.length})</Text>
      {ctrl.dashboard.orders.map((o) => (
        <View key={o.id} style={styles.listCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>KES {o.total_kes}</Text>
            <View style={styles.priceMiniPill}>
              <Text style={styles.priceMiniText}>{o.status}</Text>
            </View>
          </View>
          <Text style={styles.mutedSmall}>
            {o.items_summary} • {o.fulfillment_method}
          </Text>
        </View>
      ))}
    </>
  );
}