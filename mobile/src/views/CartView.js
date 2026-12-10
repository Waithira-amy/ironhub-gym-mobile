import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, getProductImage, styles } from '../theme/styles';

export default function CartView({ ctrl }) {
  return (
    <>
      <Text style={[styles.pageHeading, { textAlign: 'center' }]}>Cart</Text>
      {ctrl.cartEntries.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="bag-outline" size={44} color={COLORS.TEXT_MUTED} />
          <Text style={[styles.cardTitle, { marginTop: 10 }]}>Your cart is empty</Text>
          <Text style={styles.mutedSmall}>
            Add kettlebells, bands, or mats from the Store tab.
          </Text>
          <TouchableOpacity
            style={[styles.primaryPillBtn, { marginTop: 16 }]}
            onPress={() => ctrl.setTab('store')}
          >
            <Text style={styles.primaryPillText}>Explore Store</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {ctrl.cartEntries.map(([id, qty]) => {
            const prod = ctrl.products.find((p) => p.id === Number(id));
            if (!prod) return null;
            const isRemoving = ctrl.confirmRemoveId === prod.id;
            return (
              <View key={prod.id} style={styles.cartItemCard}>
                <View style={styles.cartRow}>
                  <Image
                    source={{ uri: getProductImage(prod.name, prod.category) }}
                    style={styles.cartThumb}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {prod.name}
                    </Text>
                    <Text style={styles.mutedSmall}>{prod.category}</Text>
                    <View style={[styles.rowBetween, { marginTop: 8 }]}>
                      <View style={styles.priceMiniPill}>
                        <Text style={styles.priceMiniText}>KES {prod.price_kes * qty}</Text>
                      </View>
                      <View style={styles.qtyControls}>
                        <TouchableOpacity onPress={() => ctrl.updateCart(prod.id, -1, prod.stock)}>
                          <Text style={styles.qtyBtn}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyNum}>{qty}</Text>
                        <TouchableOpacity onPress={() => ctrl.updateCart(prod.id, 1, prod.stock)}>
                          <Text style={styles.qtyBtn}>+</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => ctrl.setConfirmRemoveId(isRemoving ? null : prod.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={17}
                            color={COLORS.TEXT_MUTED}
                            style={{ marginLeft: 8 }}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>

                {isRemoving && (
                  <View style={styles.removeConfirmBox}>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}
                    >
                      <Ionicons name="trash-outline" size={15} color={COLORS.TEXT_DARK} />
                      <Text style={styles.removeConfirmTitle}>Remove item</Text>
                    </View>
                    <View style={styles.removeBtnRow}>
                      <TouchableOpacity
                        style={styles.removeNoBtn}
                        onPress={() => ctrl.setConfirmRemoveId(null)}
                      >
                        <Text style={{ color: COLORS.TEXT_DARK, fontWeight: '600' }}>No</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.removeYesBtn}
                        onPress={() => {
                          ctrl.updateCart(prod.id, -qty, prod.stock);
                          ctrl.setConfirmRemoveId(null);
                        }}
                      >
                        <Text style={{ color: '#FFF', fontWeight: '700' }}>Yes</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          <View style={styles.summaryCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>KES {ctrl.cartTotal}</Text>
            </View>

            <View style={[styles.rowBetween, { marginTop: 12 }]}>
              <Text style={styles.mutedSmall}>Delivery Options</Text>
              <TouchableOpacity
                onPress={() =>
                  ctrl.setFulfillment(
                    ctrl.fulfillment === 'Front-Desk Gym Pickup'
                      ? 'Home Delivery'
                      : 'Front-Desk Gym Pickup'
                  )
                }
              >
                <Text style={{ color: COLORS.TEXT_DARK, fontWeight: '700', fontSize: 12 }}>
                  {ctrl.fulfillment} ⌄
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.fullCtaBtn} onPress={ctrl.checkoutStore}>
              <Ionicons name="bag-check-outline" size={18} color="#FFF" />
              <Text style={styles.fullCtaText}>KES {ctrl.cartTotal} • Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </>
  );
}