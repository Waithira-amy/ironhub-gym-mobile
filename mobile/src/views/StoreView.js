import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, getProductImage, styles } from '../theme/styles';

export default function StoreView({ ctrl }) {
  const [hoveredBtnId, setHoveredBtnId] = useState(null);

  const storeCategories = ['All', ...Array.from(new Set(ctrl.products.map((p) => p.category)))];
  const filteredProducts = ctrl.products.filter(
    (p) => ctrl.storeCategory === 'All' || p.category === ctrl.storeCategory
  );

  return (
    <>
      {/* Market Title Banner */}
      <View
        style={{
          backgroundColor: COLORS.SURFACE,
          borderRadius: 22,
          padding: 16,
          marginBottom: 14,
          borderWidth: 1,
          borderColor: '#EEF2FF',
          shadowColor: '#000',
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <View style={styles.rowBetween}>
          <View style={styles.yellowBadge}>
            <Text style={styles.yellowBadgeText}>Official Gear Store</Text>
          </View>
          <TouchableOpacity
            onPress={() => ctrl.setTab('cart')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Ionicons name="bag-handle" size={14} color={COLORS.PRIMARY} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.PRIMARY }}>
              {ctrl.cartCount} {ctrl.cartCount === 1 ? 'item' : 'items'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.pageHeading, { marginTop: 8, marginBottom: 2, fontSize: 20 }]}>
          Welcome to Iron Hub Market
        </Text>
        <Text style={styles.mutedSmall}>
          Pro-grade home gym equipment • Front-desk pickup or Nairobi doorstep delivery.
        </Text>
      </View>

      {/* Category Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {storeCategories.map((cat) => {
          const active = ctrl.storeCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => ctrl.setStoreCategory(cat)}
            >
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Equipment Product Grid */}
      <View style={styles.grid}>
        {filteredProducts.map((prod) => {
          const inCart = ctrl.cart[prod.id] || 0;
          const fav = ctrl.favorites[`prod-${prod.id}`];
          const isHovered = hoveredBtnId === prod.id;
          const outOfStock = prod.stock <= 0;

          return (
            <TouchableOpacity
              key={prod.id}
              activeOpacity={0.92}
              style={[
                styles.gridCard,
                inCart > 0 && { borderWidth: 1.5, borderColor: COLORS.PRIMARY },
              ]}
              onPress={() => ctrl.setSelectedProduct(prod)}
            >
              <View style={[styles.cardArtBox, { height: 132 }]}>
                <Image
                  source={{ uri: getProductImage(prod.name, prod.category) }}
                  style={styles.cardImage}
                />
                {prod.stock <= 10 && (
                  <View style={styles.yellowBadgeFloating}>
                    <Text style={styles.yellowBadgeText}>Top Item</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.heartCircle}
                  onPress={() => ctrl.toggleFav(`prod-${prod.id}`)}
                >
                  <Ionicons
                    name={fav ? 'heart' : 'heart-outline'}
                    size={15}
                    color={fav ? COLORS.PRIMARY : COLORS.TEXT_DARK}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.goalTagText}>{prod.category.toUpperCase()}</Text>
              <Text style={styles.gridTitle} numberOfLines={2}>
                {prod.name}
              </Text>
              <Text style={styles.gridSub}>
                {outOfStock ? 'Out of stock' : `${prod.stock} in stock`}
              </Text>

              {/* Price Pill that transforms into "Add to Cart" on Hover */}
              <Pressable
                disabled={outOfStock}
                onHoverIn={() => setHoveredBtnId(prod.id)}
                onHoverOut={() => setHoveredBtnId((prev) => (prev === prod.id ? null : prev))}
                onPress={(e) => {
                  e.stopPropagation?.();
                  ctrl.updateCart(prod.id, 1, prod.stock);
                }}
                style={({ pressed }) => [
                  styles.priceOutlinePill,
                  {
                    backgroundColor:
                      isHovered || pressed
                        ? COLORS.PRIMARY
                        : inCart > 0
                        ? '#EEF2FF'
                        : COLORS.SURFACE,
                    borderColor:
                      isHovered || pressed || inCart > 0 ? COLORS.PRIMARY : '#D1D5DB',
                  },
                ]}
              >
                <Ionicons
                  name={
                    isHovered
                      ? 'cart'
                      : inCart > 0
                      ? 'checkmark-circle'
                      : 'bag-add-outline'
                  }
                  size={14}
                  color={
                    isHovered
                      ? '#FFFFFF'
                      : inCart > 0
                      ? COLORS.PRIMARY
                      : COLORS.TEXT_DARK
                  }
                />
                <Text
                  style={[
                    styles.priceOutlineText,
                    {
                      color: isHovered
                        ? '#FFFFFF'
                        : inCart > 0
                        ? COLORS.PRIMARY
                        : COLORS.TEXT_DARK,
                    },
                  ]}
                >
                  {outOfStock
                    ? 'Sold Out'
                    : isHovered
                    ? 'Add to Cart'
                    : inCart > 0
                    ? `In Cart (${inCart})`
                    : `KES ${prod.price_kes.toLocaleString()}`}
                </Text>
              </Pressable>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Product Detail Bottom Sheet Modal */}
      <Modal visible={!!ctrl.selectedProduct} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => ctrl.setSelectedProduct(null)}
              >
                <Ionicons name="arrow-back" size={18} color={COLORS.TEXT_DARK} />
              </TouchableOpacity>
              <Text style={styles.cardTitle}>Equipment Details</Text>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() =>
                  ctrl.selectedProduct && ctrl.toggleFav(`prod-${ctrl.selectedProduct.id}`)
                }
              >
                <Ionicons
                  name={
                    ctrl.selectedProduct && ctrl.favorites[`prod-${ctrl.selectedProduct.id}`]
                      ? 'heart'
                      : 'heart-outline'
                  }
                  size={18}
                  color={COLORS.PRIMARY}
                />
              </TouchableOpacity>
            </View>

            {ctrl.selectedProduct && (
              <>
                <View style={styles.detailHeroBox}>
                  <Image
                    source={{
                      uri: getProductImage(
                        ctrl.selectedProduct.name,
                        ctrl.selectedProduct.category
                      ),
                    }}
                    style={styles.detailHeroImg}
                  />
                  <View style={styles.yellowBadgeFloating}>
                    <Text style={styles.yellowBadgeText}>{ctrl.selectedProduct.category}</Text>
                  </View>
                </View>

                <Text style={styles.pageHeading}>{ctrl.selectedProduct.name}</Text>
                <Text style={styles.mutedSmall}>{ctrl.selectedProduct.description}</Text>

                <Text style={[styles.subHeading, { marginTop: 14 }]}>Package Option</Text>
                <View style={styles.chipRow}>
                  {['Standard', 'Pro Grip', 'Club Set'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.sizeCircle,
                        ctrl.selectedOption === opt && styles.sizeCircleActive,
                      ]}
                      onPress={() => ctrl.setSelectedOption(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          ctrl.selectedOption === opt && { color: '#FFF' },
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={[styles.rowBetween, { marginTop: 16 }]}>
                  <View>
                    <Text style={{ fontSize: 11, color: COLORS.TEXT_MUTED }}>Unit Price</Text>
                    <Text style={styles.totalAmount}>
                      KES {ctrl.selectedProduct.price_kes.toLocaleString()}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.primaryPillBtn,
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                      },
                    ]}
                    onPress={() => {
                      ctrl.updateCart(ctrl.selectedProduct.id, 1, ctrl.selectedProduct.stock);
                      ctrl.setSelectedProduct(null);
                      ctrl.setTab('cart');
                    }}
                  >
                    <Ionicons name="cart" size={16} color="#FFF" />
                    <Text style={styles.primaryPillText}>Add to Cart</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}