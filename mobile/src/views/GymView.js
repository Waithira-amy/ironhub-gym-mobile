import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Linking,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, getClassImage, styles } from '../theme/styles';
import { notify } from '../controllers/useIronHubController';

export default function GymView({ ctrl }) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('mpesa'); // 'mpesa' | 'card'
  const [mpesaPhone, setMpesaPhone] = useState('0769050048');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Live Class Detail & Booking Modal
  const [selectedClass, setSelectedClass] = useState(null);
  const [bookingClassId, setBookingClassId] = useState(null);

  const activePlanId = ctrl.dashboard?.membership?.plan_id;
  const bookedClassIds = new Set((ctrl.dashboard?.bookedClasses || []).map((c) => c.id));

  const filteredClasses = ctrl.classes.filter((c) => {
    const matchesCat =
      ctrl.gymFilter === 'All' || c.category.toLowerCase() === ctrl.gymFilter.toLowerCase();
    const matchesSearch =
      c.title.toLowerCase().includes(ctrl.searchQuery.toLowerCase()) ||
      c.trainer_name.toLowerCase().includes(ctrl.searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const openLink = (url) => {
    Linking.openURL(url).catch(() => {});
  };

  const handlePayForMembership = async () => {
    if (!selectedPlan) return;

    if (paymentMethod === 'mpesa') {
      const cleaned = mpesaPhone.replace(/\s+/g, '');
      if (cleaned.length < 10) {
        return notify('Invalid Number', 'Enter a valid 10-digit M-Pesa phone number.');
      }
    } else if (!cardNumber.trim() || !cardExpiry.trim() || !cardCvc.trim()) {
      return notify('Incomplete Card', 'Fill in all card payment details.');
    }

    setProcessingPayment(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      await ctrl.activatePlan(selectedPlan.id);
      const paidPlan = selectedPlan;
      setSelectedPlan(null);
      notify(
        'Payment Confirmed',
        `KES ${paidPlan.price_kes} paid via ${
          paymentMethod === 'mpesa' ? `M-Pesa (${mpesaPhone})` : 'Card'
        }. ${paidPlan.name} is now active!`
      );
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleConfirmClassBooking = async (cls) => {
    if (!cls) return;
    setBookingClassId(cls.id);
    try {
      await ctrl.bookClass(cls.id);
      setSelectedClass(null);
    } finally {
      setBookingClassId(null);
    }
  };

  const getClassMeta = (category = '') => {
    const c = category.toLowerCase();
    if (c.includes('zumba')) {
      return {
        studio: 'Studio A • Rhythm & Dance Floor',
        intensity: 'Moderate • Cardio & Rhythm',
        gear: 'Indoor trainers, towel & water bottle',
        duration: '50 mins',
      };
    }
    if (c.includes('hiit')) {
      return {
        studio: 'Turf Zone • Functional Performance Bay',
        intensity: 'High Intensity • Strength & Burn',
        gear: 'Cross-trainers, sweat towel & 1L water',
        duration: '45 mins',
      };
    }
    return {
      studio: 'Studio B • Main Aerobics Deck',
      intensity: 'All Levels • Endurance & Core',
      gear: 'Supportive sneakers, mat & water bottle',
      duration: '55 mins',
    };
  };

  return (
    <>
      {/* Compact Right-Aligned Fitness Group Pill */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => ctrl.setTab('groups')}
        style={{
          alignSelf: 'flex-end',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          backgroundColor: '#EEF2FF',
          borderWidth: 1.2,
          borderColor: COLORS.PRIMARY,
          borderRadius: 20,
          paddingHorizontal: 13,
          paddingVertical: 7,
          marginBottom: 12,
          shadowColor: COLORS.PRIMARY,
          shadowOpacity: 0.12,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <Ionicons name="people" size={14} color={COLORS.PRIMARY} />
        <Text style={{ color: COLORS.PRIMARY, fontSize: 12, fontWeight: '800' }}>
          Join a Fitness Group
        </Text>
        <Ionicons name="chevron-forward" size={14} color={COLORS.PRIMARY} />
      </TouchableOpacity>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={COLORS.TEXT_MUTED} />
        <TextInput
          style={styles.searchInput}
          value={ctrl.searchQuery}
          onChangeText={ctrl.setSearchQuery}
          placeholder="Search classes or coaches (Zumba, HIIT, Kamau)..."
          placeholderTextColor={COLORS.TEXT_MUTED}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {['All', 'Zumba', 'Aerobics', 'HIIT'].map((cat) => {
          const active = ctrl.gymFilter === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => ctrl.setGymFilter(cat)}
            >
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Compact Membership Tiers Section */}
      <View style={styles.rowBetween}>
        <Text style={styles.subHeading}>Membership Tiers</Text>
        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.PRIMARY }}>
          Tap to Pay
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
        {ctrl.plans.map((p, idx) => {
          const isCurrent = activePlanId === p.id;
          return (
            <TouchableOpacity
              key={p.id}
              activeOpacity={0.9}
              onPress={() => setSelectedPlan(p)}
              style={[
                styles.planCard,
                {
                  width: 185,
                  padding: 13,
                  borderRadius: 20,
                  borderWidth: isCurrent || idx === 1 ? 1.5 : 0,
                  borderColor: isCurrent ? '#16A34A' : COLORS.PRIMARY,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                {isCurrent ? (
                  <View
                    style={{
                      backgroundColor: '#DCFCE7',
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 10,
                    }}
                  >
                    <Text style={{ fontSize: 9, fontWeight: '800', color: '#15803D' }}>
                      ✓ ACTIVE
                    </Text>
                  </View>
                ) : idx === 1 ? (
                  <View style={[styles.yellowBadge, { paddingHorizontal: 8, paddingVertical: 3 }]}>
                    <Text style={[styles.yellowBadgeText, { fontSize: 9 }]}>Popular</Text>
                  </View>
                ) : (
                  <Text style={[styles.durationTag, { fontSize: 10 }]}>
                    {p.duration_days}D PASS
                  </Text>
                )}

                <TouchableOpacity onPress={() => ctrl.toggleFav(`plan-${p.id}`)}>
                  <Ionicons
                    name={ctrl.favorites[`plan-${p.id}`] ? 'heart' : 'heart-outline'}
                    size={16}
                    color={ctrl.favorites[`plan-${p.id}`] ? COLORS.PRIMARY : COLORS.TEXT_MUTED}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.cardTitle, { fontSize: 14, marginTop: 8 }]} numberOfLines={1}>
                {p.name}
              </Text>

              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3, marginTop: 2 }}>
                <Text style={{ fontSize: 17, fontWeight: '900', color: COLORS.TEXT_DARK }}>
                  KES {p.price_kes.toLocaleString()}
                </Text>
                <Text style={{ fontSize: 10, color: COLORS.TEXT_MUTED }}>
                  /{p.duration_days}d
                </Text>
              </View>

              <Text
                style={{ fontSize: 11, color: COLORS.TEXT_MUTED, marginTop: 5, marginBottom: 8 }}
                numberOfLines={2}
              >
                {p.perks}
              </Text>

              <TouchableOpacity
                style={[
                  styles.priceOutlinePill,
                  {
                    paddingVertical: 6,
                    marginTop: 2,
                    backgroundColor: isCurrent ? '#F0FDF4' : COLORS.PRIMARY,
                    borderColor: isCurrent ? '#16A34A' : COLORS.PRIMARY,
                  },
                ]}
                onPress={() => setSelectedPlan(p)}
              >
                <Ionicons
                  name={isCurrent ? 'refresh-outline' : 'card-outline'}
                  size={13}
                  color={isCurrent ? '#15803D' : '#FFFFFF'}
                />
                <Text
                  style={[
                    styles.priceOutlineText,
                    { fontSize: 11, color: isCurrent ? '#15803D' : '#FFFFFF' },
                  ]}
                >
                  {isCurrent ? 'Renew' : 'Select & Pay'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Live Floor Classes Section */}
      <View style={styles.rowBetween}>
        <Text style={styles.subHeading}>Live Floor Classes</Text>
        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.PRIMARY }}>
          {filteredClasses.length} Sessions
        </Text>
      </View>

      <View style={styles.grid}>
        {filteredClasses.map((c) => {
          const spotsLeft = Math.max(0, c.capacity - c.booked_count);
          const isFull = spotsLeft <= 0;
          const isBooked = bookedClassIds.has(c.id);
          const fav = ctrl.favorites[`cls-${c.id}`];
          const fillRatio = Math.min(100, Math.round((c.booked_count / c.capacity) * 100));

          return (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.9}
              onPress={() => setSelectedClass(c)}
              style={[
                styles.gridCard,
                isBooked && { borderWidth: 1.5, borderColor: '#16A34A' },
              ]}
            >
              <View style={styles.cardArtBox}>
                <Image source={{ uri: getClassImage(c.category) }} style={styles.cardImage} />
                {isBooked ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      backgroundColor: '#DCFCE7',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 10,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '800', color: '#15803D' }}>
                      ✓ Reserved
                    </Text>
                  </View>
                ) : (
                  spotsLeft <= 5 &&
                  !isFull && (
                    <View style={styles.yellowBadgeFloating}>
                      <Text style={styles.yellowBadgeText}>Few Left</Text>
                    </View>
                  )
                )}
                <TouchableOpacity
                  style={styles.heartCircle}
                  onPress={() => ctrl.toggleFav(`cls-${c.id}`)}
                >
                  <Ionicons
                    name={fav ? 'heart' : 'heart-outline'}
                    size={15}
                    color={fav ? COLORS.PRIMARY : COLORS.TEXT_DARK}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.goalTagText}>{c.category.toUpperCase()}</Text>
              <Text style={styles.gridTitle} numberOfLines={1}>
                {c.title}
              </Text>
              <Text style={styles.gridSub} numberOfLines={1}>
                {c.trainer_name} • {c.schedule_time}
              </Text>

              <View
                style={{
                  height: 4,
                  backgroundColor: COLORS.CARD_IMG_BG,
                  borderRadius: 4,
                  overflow: 'hidden',
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    width: `${fillRatio}%`,
                    height: '100%',
                    backgroundColor: isBooked ? '#16A34A' : COLORS.PRIMARY,
                  }}
                />
              </View>

              <TouchableOpacity
                disabled={isFull || isBooked}
                style={[
                  styles.priceOutlinePill,
                  isBooked
                    ? { borderColor: '#16A34A', backgroundColor: '#F0FDF4' }
                    : !isFull && styles.activeActionOutline,
                ]}
                onPress={() => setSelectedClass(c)}
              >
                <Ionicons
                  name={isBooked ? 'checkmark-circle' : 'calendar-outline'}
                  size={13}
                  color={isBooked ? '#15803D' : isFull ? COLORS.TEXT_MUTED : COLORS.PRIMARY}
                />
                <Text
                  style={[
                    styles.priceOutlineText,
                    {
                      color: isBooked ? '#15803D' : isFull ? COLORS.TEXT_MUTED : COLORS.PRIMARY,
                    },
                  ]}
                >
                  {isBooked ? 'Booked' : isFull ? 'Full' : `Book (${spotsLeft}/${c.capacity})`}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Visit IronHub Gym — Location, Contact & Social Media */}
      <Text style={[styles.subHeading, { marginTop: 22 }]}>Visit IronHub Gym</Text>
      <View
        style={{
          backgroundColor: COLORS.SURFACE,
          borderRadius: 24,
          padding: 18,
          shadowColor: '#000',
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <View style={styles.rowBetween}>
          <View style={styles.yellowBadge}>
            <Text style={styles.yellowBadgeText}>Open 5:30 AM – 10:00 PM</Text>
          </View>
          <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.PRIMARY }}>
            Nairobi, KE
          </Text>
        </View>

        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}
          onPress={() => openLink('https://maps.google.com/?q=Ngong+Road,+Kilimani,+Nairobi')}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: COLORS.CARD_IMG_BG,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="location-outline" size={18} color={COLORS.PRIMARY} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.TEXT_DARK }}>
              4th Floor, Adlife Plaza, Kilimani
            </Text>
            <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED }}>
              Chania Avenue / Ring Road, Nairobi • Tap for Map
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}
          onPress={() => openLink('tel:+254712345678')}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: COLORS.CARD_IMG_BG,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="call-outline" size={18} color={COLORS.PRIMARY} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.TEXT_DARK }}>
              +254 712 345 678
            </Text>
            <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED }}>
              Front Desk & Membership Support
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}
          onPress={() => openLink('mailto:hello@ironhub.co.ke')}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: COLORS.CARD_IMG_BG,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="mail-outline" size={18} color={COLORS.PRIMARY} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.TEXT_DARK }}>
              hello@ironhub.co.ke
            </Text>
            <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED }}>
              Inquiries, Corporate Passes & Trainer Bookings
            </Text>
          </View>
        </TouchableOpacity>

        <View
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: '#F3F4F6',
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.TEXT_DARK, marginBottom: 10 }}>
            Follow @ironhubgym
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[
              { label: 'Instagram', icon: 'logo-instagram', url: 'https://instagram.com' },
              { label: 'TikTok', icon: 'logo-tiktok', url: 'https://tiktok.com' },
              { label: 'X', icon: 'logo-twitter', url: 'https://x.com' },
              { label: 'YouTube', icon: 'logo-youtube', url: 'https://youtube.com' },
            ].map((social) => (
              <TouchableOpacity
                key={social.label}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: COLORS.BG,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 16,
                }}
                onPress={() => openLink(social.url)}
              >
                <Ionicons name={social.icon} size={15} color={COLORS.PRIMARY} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.TEXT_DARK }}>
                  {social.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Live Class Booking Sheet Modal */}
      <Modal visible={!!selectedClass} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => setSelectedClass(null)}
              >
                <Ionicons name="close" size={18} color={COLORS.TEXT_DARK} />
              </TouchableOpacity>
              <Text style={styles.cardTitle}>Class Details</Text>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => selectedClass && ctrl.toggleFav(`cls-${selectedClass.id}`)}
              >
                <Ionicons
                  name={
                    selectedClass && ctrl.favorites[`cls-${selectedClass.id}`]
                      ? 'heart'
                      : 'heart-outline'
                  }
                  size={18}
                  color={COLORS.PRIMARY}
                />
              </TouchableOpacity>
            </View>

            {selectedClass && (() => {
              const meta = getClassMeta(selectedClass.category);
              const spotsLeft = Math.max(0, selectedClass.capacity - selectedClass.booked_count);
              const isFull = spotsLeft <= 0;
              const isBooked = bookedClassIds.has(selectedClass.id);

              return (
                <>
                  <View style={styles.detailHeroBox}>
                    <Image
                      source={{ uri: getClassImage(selectedClass.category) }}
                      style={styles.detailHeroImg}
                    />
                    <View style={styles.yellowBadgeFloating}>
                      <Text style={styles.yellowBadgeText}>
                        {selectedClass.category} • {meta.duration}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.pageHeading}>{selectedClass.title}</Text>
                  <Text style={styles.mutedSmall}>
                    Led by {selectedClass.trainer_name} • {selectedClass.schedule_time}
                  </Text>

                  <View
                    style={{
                      backgroundColor: COLORS.BG,
                      borderRadius: 18,
                      padding: 14,
                      marginTop: 14,
                      gap: 10,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="business-outline" size={16} color={COLORS.PRIMARY} />
                      <Text style={{ fontSize: 12, color: COLORS.TEXT_DARK, fontWeight: '600' }}>
                        {meta.studio}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="flame-outline" size={16} color={COLORS.PRIMARY} />
                      <Text style={{ fontSize: 12, color: COLORS.TEXT_DARK, fontWeight: '600' }}>
                        {meta.intensity}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="people-outline" size={16} color={COLORS.PRIMARY} />
                      <Text style={{ fontSize: 12, color: COLORS.TEXT_DARK, fontWeight: '600' }}>
                        {spotsLeft} of {selectedClass.capacity} floor spots available
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="bag-check-outline" size={16} color={COLORS.PRIMARY} />
                      <Text style={{ fontSize: 12, color: COLORS.TEXT_MUTED, flex: 1 }}>
                        Bring: {meta.gear}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    disabled={isFull || isBooked || bookingClassId === selectedClass.id}
                    style={[
                      styles.fullCtaBtn,
                      {
                        backgroundColor: isBooked
                          ? '#16A34A'
                          : isFull
                          ? '#9CA3AF'
                          : COLORS.PRIMARY,
                        marginTop: 18,
                      },
                    ]}
                    onPress={() => handleConfirmClassBooking(selectedClass)}
                  >
                    {bookingClassId === selectedClass.id ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons
                          name={isBooked ? 'checkmark-circle' : 'calendar-outline'}
                          size={18}
                          color="#FFFFFF"
                        />
                        <Text style={styles.fullCtaText}>
                          {isBooked
                            ? 'Spot Reserved • View in Hub'
                            : isFull
                            ? 'Session Full'
                            : `Confirm Spot Reservation (${spotsLeft} left)`}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>

      {/* Membership Payment Bottom Sheet Modal */}
      <Modal visible={!!selectedPlan} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => !processingPayment && setSelectedPlan(null)}
              >
                <Ionicons name="close" size={18} color={COLORS.TEXT_DARK} />
              </TouchableOpacity>
              <Text style={styles.cardTitle}>Membership Checkout</Text>
              <View style={{ width: 38 }} />
            </View>

            {selectedPlan && (
              <>
                <View
                  style={{
                    backgroundColor: COLORS.BG,
                    borderRadius: 20,
                    padding: 16,
                    marginTop: 14,
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                  }}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.yellowBadge}>
                      <Text style={styles.yellowBadgeText}>
                        {selectedPlan.duration_days} Days Validity
                      </Text>
                    </View>
                    <Text style={{ fontSize: 18, fontWeight: '900', color: COLORS.PRIMARY }}>
                      KES {selectedPlan.price_kes.toLocaleString()}
                    </Text>
                  </View>
                  <Text style={[styles.cardTitle, { fontSize: 17, marginTop: 8 }]}>
                    {selectedPlan.name}
                  </Text>
                  <Text style={styles.mutedSmall}>{selectedPlan.perks}</Text>
                </View>

                <Text style={[styles.subHeading, { marginTop: 16 }]}>Payment Method</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    style={[
                      styles.filterChip,
                      {
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        marginRight: 0,
                        borderWidth: 1.5,
                        borderColor: paymentMethod === 'mpesa' ? '#16A34A' : '#E5E7EB',
                        backgroundColor: paymentMethod === 'mpesa' ? '#F0FDF4' : COLORS.SURFACE,
                      },
                    ]}
                    onPress={() => setPaymentMethod('mpesa')}
                  >
                    <Ionicons
                      name="phone-portrait-outline"
                      size={16}
                      color={paymentMethod === 'mpesa' ? '#15803D' : COLORS.TEXT_DARK}
                    />
                    <Text
                      style={{
                        fontWeight: '800',
                        fontSize: 13,
                        color: paymentMethod === 'mpesa' ? '#15803D' : COLORS.TEXT_DARK,
                      }}
                    >
                      M-Pesa Express
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.filterChip,
                      {
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        marginRight: 0,
                        borderWidth: 1.5,
                        borderColor: paymentMethod === 'card' ? COLORS.PRIMARY : '#E5E7EB',
                        backgroundColor: paymentMethod === 'card' ? '#EEF2FF' : COLORS.SURFACE,
                      },
                    ]}
                    onPress={() => setPaymentMethod('card')}
                  >
                    <Ionicons
                      name="card-outline"
                      size={16}
                      color={paymentMethod === 'card' ? COLORS.PRIMARY : COLORS.TEXT_DARK}
                    />
                    <Text
                      style={{
                        fontWeight: '800',
                        fontSize: 13,
                        color: paymentMethod === 'card' ? COLORS.PRIMARY : COLORS.TEXT_DARK,
                      }}
                    >
                      Debit / Credit Card
                    </Text>
                  </TouchableOpacity>
                </View>

                {paymentMethod === 'mpesa' ? (
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.fieldLabel}>Safaricom M-Pesa Number</Text>
                    <TextInput
                      style={styles.input}
                      value={mpesaPhone}
                      onChangeText={setMpesaPhone}
                      placeholder="07XX XXX XXX"
                      placeholderTextColor={COLORS.TEXT_MUTED}
                      keyboardType="phone-pad"
                    />
                    <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED, marginTop: 6 }}>
                      An STK Push prompt will be sent to your handset to authorize KES{' '}
                      {selectedPlan.price_kes.toLocaleString()}.
                    </Text>
                  </View>
                ) : (
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.fieldLabel}>Card Number</Text>
                    <TextInput
                      style={styles.input}
                      value={cardNumber}
                      onChangeText={setCardNumber}
                      placeholder="4532 •••• •••• 8841"
                      placeholderTextColor={COLORS.TEXT_MUTED}
                    />
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.fieldLabel}>Expiry</Text>
                        <TextInput
                          style={styles.input}
                          value={cardExpiry}
                          onChangeText={setCardExpiry}
                          placeholder="MM/YY"
                          placeholderTextColor={COLORS.TEXT_MUTED}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.fieldLabel}>CVC</Text>
                        <TextInput
                          style={styles.input}
                          value={cardCvc}
                          onChangeText={setCardCvc}
                          placeholder="123"
                          placeholderTextColor={COLORS.TEXT_MUTED}
                          secureTextEntry
                        />
                      </View>
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  disabled={processingPayment}
                  style={[
                    styles.fullCtaBtn,
                    {
                      backgroundColor: paymentMethod === 'mpesa' ? '#16A34A' : COLORS.PRIMARY,
                      marginTop: 18,
                    },
                  ]}
                  onPress={handlePayForMembership}
                >
                  {processingPayment ? (
                    <>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text style={styles.fullCtaText}>
                        {paymentMethod === 'mpesa'
                          ? 'Sending STK Push...'
                          : 'Authorizing Card...'}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="lock-closed-outline" size={17} color="#FFFFFF" />
                      <Text style={styles.fullCtaText}>
                        Pay KES {selectedPlan.price_kes.toLocaleString()} Now
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}