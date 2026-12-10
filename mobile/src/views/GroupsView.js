import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, IMAGES, styles } from '../theme/styles';

const BODY_FOCUS_GROUPS = [
  {
    key: 'weight-loss',
    title: 'Weight Loss',
    subtitle: 'Fat Burn & Slimming',
    category: 'Goals',
    img: IMAGES.cg1,
    backendIndex: 0,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-weight-loss',
    inboxLabel: 'IronHub Weight Loss Inbox',
    recommendations: [
      {
        title: '25-Min Fat Burn Circuit',
        duration: '25 mins • 4 Rounds',
        details: '40s Jumping Jacks, 40s Mountain Climbers, 40s Burpees, 20s Rest.',
      },
      {
        title: 'Incline Treadmill Shred',
        duration: '30 mins • Steady Burn',
        details: '12% incline brisk walk at 5.5 km/h + 5-min core finisher.',
      },
    ],
  },
  {
    key: 'weight-gain',
    title: 'Weight Gain',
    subtitle: 'Muscle & Mass Building',
    category: 'Goals',
    img: IMAGES.cg2,
    backendIndex: 1,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-weight-gain',
    inboxLabel: 'IronHub Mass & Strength Inbox',
    recommendations: [
      {
        title: 'Heavy Compound Mass Builder',
        duration: '45 mins • 4 Sets x 8 Reps',
        details: 'Barbell Squats, Bench Press, Bent-Over Rows & Overhead Press.',
      },
      {
        title: 'Progressive Overload Push-Pull',
        duration: '40 mins • Hypertrophy',
        details: 'Incline Dumbbell Press, Lat Pulldowns & Romanian Deadlifts.',
      },
    ],
  },
  {
    key: 'glutes',
    title: 'Glutes & Legs',
    subtitle: 'Squats, Hip Thrusts & Tone',
    category: 'Lower Body',
    img: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&q=80',
    backendIndex: 2,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-glutes-legs',
    inboxLabel: 'IronHub Glutes & Legs Inbox',
    recommendations: [
      {
        title: 'Glute Sculpt & Lift Session',
        duration: '35 mins • 4 Sets x 12 Reps',
        details: 'Barbell Hip Thrusts, Bulgarian Split Squats, Cable Kickbacks & Step-Ups.',
      },
      {
        title: 'Resistance Band Burnout',
        duration: '20 mins • Toning Finisher',
        details: '30s Banded Crab Walks, 20 Glute Bridges, 15 Jump Squats (3 rounds).',
      },
    ],
  },
  {
    key: 'arms',
    title: 'Biceps & Triceps',
    subtitle: 'Arm Sculpting & Strength',
    category: 'Upper Body',
    img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&q=80',
    backendIndex: 1,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-arms',
    inboxLabel: 'IronHub Biceps & Triceps Inbox',
    recommendations: [
      {
        title: 'Arm Blaster Superset',
        duration: '30 mins • 4 Sets x 10 Reps',
        details: 'Dumbbell Bicep Curls paired with Overhead Tricep Extensions & Rope Pushdowns.',
      },
      {
        title: 'Hammer Curl & Dip Finisher',
        duration: '20 mins • Pump & Definition',
        details: '3x12 Hammer Curls, 3x12 Bench Dips, 3x15 Concentration Curls.',
      },
    ],
  },
  {
    key: 'core',
    title: 'Core & Abs',
    subtitle: 'Flat Stomach & Stability',
    category: 'Core',
    img: IMAGES.cg4,
    backendIndex: 3,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-core-abs',
    inboxLabel: 'IronHub Core & Abs Inbox',
    recommendations: [
      {
        title: '15-Min Flat Core Finisher',
        duration: '15 mins • 3 Rounds',
        details: '45s Plank Hold, 20 Russian Twists, 15 Leg Raises, 20 Bicycle Crunches.',
      },
      {
        title: 'Kettlebell Core Stability',
        duration: '25 mins • Full Midsection',
        details: 'Suitcase Carries, Dead Bugs, Flutter Kicks & Hollow Body Holds.',
      },
    ],
  },
  {
    key: 'stamina',
    title: 'Cardio & Stamina',
    subtitle: 'Endurance & Energy',
    category: 'Goals',
    img: IMAGES.cg3,
    backendIndex: 2,
    inboxUrl: 'https://chat.whatsapp.com/ironhub-stamina',
    inboxLabel: 'IronHub Cardio & Stamina Inbox',
    recommendations: [
      {
        title: 'Endurance Engine Intervals',
        duration: '30 mins • Conditioning',
        details: '1-min Skip Rope, 1-min Kettlebell Swings, 1-min Rowing Sprint (6 rounds).',
      },
      {
        title: 'Rhythm & Agility Flow',
        duration: '35 mins • Stamina',
        details: 'High Knees, Lateral Box Shuffles, Step Jacks & Active Recovery.',
      },
    ],
  },
];

export default function GroupsView({ ctrl }) {
  const [groupFilter, setGroupFilter] = useState('All');
  const [selectedGroupItem, setSelectedGroupItem] = useState(null);

  const filteredGroups = BODY_FOCUS_GROUPS.filter(
    (item) => groupFilter === 'All' || item.category === groupFilter
  );

  const handleOpenFriendlyGroup = (item) => {
    setSelectedGroupItem(item);
    const targetBackendGroup =
      ctrl.groups[item.backendIndex] || ctrl.groups[0] || { id: 1, name: item.title };
    ctrl.openGroup(targetBackendGroup);
  };

  const openInboxLink = (url) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <>
      <Text style={styles.pageHeading}>Fitness Connect Groups</Text>
      <Text style={[styles.mutedSmall, { marginBottom: 12 }]}>
        Pick your body focus or fitness goal to create routines, view recommendations & join the group inbox.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {['All', 'Goals', 'Lower Body', 'Upper Body', 'Core'].map((cat) => {
          const active = groupFilter === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setGroupFilter(cat)}
            >
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.grid}>
        {filteredGroups.map((item) => {
          const fav = ctrl.favorites[`cg-${item.key}`];
          return (
            <TouchableOpacity
              key={item.key}
              style={styles.gridCard}
              onPress={() => handleOpenFriendlyGroup(item)}
            >
              <View style={styles.cardArtBox}>
                <Image source={{ uri: item.img }} style={styles.cardImage} />
                <View style={styles.yellowBadgeFloating}>
                  <Text style={styles.yellowBadgeText}>{item.category}</Text>
                </View>
                <TouchableOpacity
                  style={styles.heartCircle}
                  onPress={() => ctrl.toggleFav(`cg-${item.key}`)}
                >
                  <Ionicons
                    name={fav ? 'heart' : 'heart-outline'}
                    size={15}
                    color={fav ? COLORS.PRIMARY : COLORS.TEXT_DARK}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.goalTagText} numberOfLines={1}>
                {item.subtitle}
              </Text>
              <Text style={styles.gridTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.priceOutlinePill}>
                <Ionicons name="chatbubbles-outline" size={13} color={COLORS.TEXT_DARK} />
                <Text style={styles.priceOutlineText}>Open Group</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <Modal visible={!!ctrl.activeGroup} animationType="slide">
        <View style={styles.screen}>
          <View style={styles.phoneFrame}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => ctrl.setActiveGroup(null)}
              >
                <Ionicons name="arrow-back" size={18} color={COLORS.TEXT_DARK} />
              </TouchableOpacity>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {selectedGroupItem?.title || ctrl.activeGroup?.name}
              </Text>
              <TouchableOpacity
                style={styles.primaryPillBtn}
                onPress={() => ctrl.joinGroup(ctrl.activeGroup.id)}
              >
                <Text style={styles.primaryPillText}>Join CG</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
              {/* 1. Join Group Inbox Community Banner */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() =>
                  openInboxLink(selectedGroupItem?.inboxUrl || 'https://chat.whatsapp.com')
                }
                style={{
                  backgroundColor: '#EEF2FF',
                  borderWidth: 1.2,
                  borderColor: COLORS.PRIMARY,
                  borderRadius: 20,
                  padding: 14,
                  marginBottom: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: COLORS.PRIMARY,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="chatbubbles" size={18} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.TEXT_DARK }}>
                      Join {selectedGroupItem?.title || 'Group'} Inbox Community
                    </Text>
                    <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED }} numberOfLines={1}>
                      {selectedGroupItem?.inboxLabel || 'Daily check-ins, accountability & trainer Q&A'}
                    </Text>
                  </View>
                </View>
                <Ionicons name="open-outline" size={18} color={COLORS.PRIMARY} />
              </TouchableOpacity>

              {/* 2. Create Routine (Saves Directly to User's Hub Profile) */}
              <View style={styles.listCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>Create a Workout Routine</Text>
                  <View style={styles.yellowBadge}>
                    <Text style={styles.yellowBadgeText}>Saves to Profile</Text>
                  </View>
                </View>
                <Text style={styles.mutedSmall}>
                  Build your own workout plan and save it directly to your Hub profile.
                </Text>

                <TextInput
                  style={styles.input}
                  value={ctrl.postTitle}
                  onChangeText={ctrl.setPostTitle}
                  placeholder="Routine Title (e.g. My 20-Min Glute & Core Plan)"
                  placeholderTextColor={COLORS.TEXT_MUTED}
                />
                <TextInput
                  style={[styles.input, { height: 74 }]}
                  value={ctrl.postBody}
                  onChangeText={ctrl.setPostBody}
                  placeholder="Write your sets, reps, and rest times..."
                  placeholderTextColor={COLORS.TEXT_MUTED}
                  multiline
                />

                <TouchableOpacity
                  style={styles.fullCtaBtn}
                  onPress={() =>
                    ctrl.saveRoutineToProfile(selectedGroupItem?.title || 'Fitness Group')
                  }
                >
                  <Ionicons name="bookmark-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.fullCtaText}>Create & Save to Profile</Text>
                </TouchableOpacity>
              </View>

              {/* 3. Workout Recommendations Section */}
              <View style={[styles.rowBetween, { marginTop: 8, marginBottom: 10 }]}>
                <Text style={styles.subHeading}>Workout Recommendations</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.PRIMARY }}>
                  Coach Curated
                </Text>
              </View>

              {(selectedGroupItem?.recommendations || []).map((rec, index) => (
                <View
                  key={index}
                  style={[
                    styles.listCard,
                    { borderColor: COLORS.PRIMARY, borderWidth: 1.2 },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{rec.title}</Text>
                    <View style={styles.yellowBadge}>
                      <Text style={styles.yellowBadgeText}>Recommended</Text>
                    </View>
                  </View>
                  <Text style={styles.goalTagText}>{rec.duration}</Text>
                  <Text style={[styles.mutedSmall, { marginTop: 6 }]}>{rec.details}</Text>
                </View>
              ))}

              {/* Any Pinned Trainer Posts from Backend */}
              {ctrl.groupPosts
                .filter((p) => p.is_pinned === 1)
                .map((post) => (
                  <View
                    key={post.id}
                    style={[
                      styles.listCard,
                      { borderColor: COLORS.PRIMARY, borderWidth: 1.2 },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={styles.cardTitle}>{post.title}</Text>
                      <View style={styles.yellowBadge}>
                        <Text style={styles.yellowBadgeText}>Trainer Pick</Text>
                      </View>
                    </View>
                    <Text style={styles.goalTagText}>
                      {post.author_name} • {post.author_role}
                    </Text>
                    <Text style={[styles.mutedSmall, { marginTop: 6 }]}>
                      {post.routine_body}
                    </Text>
                  </View>
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}