import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Image,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Modal,
  Alert,
  Switch,
  StatusBar,
} from 'react-native';

// Import Alias
import { useTheme } from '@contexts/ThemeContext';
import { Typography } from '@components/ui/Typography';
import { ShopInput } from '@components/ui/ShopInput';
import { ShopButton } from '@components/ui/ShopButton';
import { fetchProducts, Product } from '@services/productApi';
import {
  STUDENT,
  VARIANT,
  BANNER_IMAGE_ID,
  FLASH_SECONDS,
  examStamp,
} from '@constants/student';
import { useCountdown } from '@hooks/useCountdown';
import { useQuantityReducer } from '@reducers/quantityReducer';

type CategoryId = 'all' | 'food' | 'drink' | 'study';

const BASE_CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'food', label: 'Đồ ăn' },
  { id: 'drink', label: 'Nước' },
  { id: 'study', label: 'Học tập' },
];

export default function HomeScreen() {
  const { theme, isDark, toggleTheme } = useTheme();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // (D) Thứ tự xuôi hoặc đảo theo VARIANT.chipsReversed
  const categoriesList = useMemo(() => {
    return VARIANT.chipsReversed ? [...BASE_CATEGORIES].reverse() : BASE_CATEGORIES;
  }, []);

  const [selectedChipLabel, setSelectedChipLabel] = useState<string>(categoriesList[0].label);

  // (A) Countdown mm:ss (Flash)
  const { formattedTime, isExpired } = useCountdown(FLASH_SECONDS || 332);

  // Modal State & Quantity Reducer
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { state: quantityState, increment, decrement, reset } = useQuantityReducer();

  const loadData = useCallback(() => {
    let isAlive = true;
    setLoading(true);
    setError(false);

    fetchProducts()
      .then((data) => {
        if (isAlive) setProducts(data);
      })
      .catch(() => {
        if (isAlive) setError(true);
      })
      .finally(() => {
        if (isAlive) setLoading(false);
      });

    return () => {
      isAlive = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = loadData();
    return cleanup;
  }, [loadData]);

  // (B) Lọc sản phẩm theo danh mục & từ khoá tìm kiếm
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      let catId: CategoryId = 'all';
      if (selectedChipLabel === 'Đồ ăn') catId = 'food';
      if (selectedChipLabel === 'Nước') catId = 'drink';
      if (selectedChipLabel === 'Học tập') catId = 'study';

      const matchCategory = catId === 'all' || item.category === catId;
      const matchSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase().trim());
      return matchCategory && matchSearch;
    });
  }, [products, selectedChipLabel, searchQuery]);

  const handleOpenModal = (product: Product) => {
    setSelectedProduct(product);
    reset();
  };

  // Xác nhận đặt hàng -> Hiện hộp thoại Alert đúng chuẩn đề bài
  const handleConfirmOrder = () => {
    if (!selectedProduct) return;
    const stamp = examStamp();
    Alert.alert(
      `CampusMart · ${STUDENT.mssv}`,
      `${STUDENT.hoTen} (#${stamp}) đã ghi nhận: ${selectedProduct.title} × ${quantityState.quantity}. Nhận tại quầy KTX.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setSelectedProduct(null);
            reset();
          },
        },
      ]
    );
  };

  // (0) Header / Footer Watermark
  const renderWatermark = () => (
    <View style={[styles.watermarkBar, { backgroundColor: isDark ? 'rgba(15, 118, 110, 0.3)' : 'rgba(15, 118, 110, 0.12)' }]}>
      <Typography variant="caption" style={{ color: isDark ? theme.border : theme.primary, fontWeight: 'bold' }}>
        TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{examStamp()}
      </Typography>
    </View>
  );

  // 1. MÀN HÌNH ĐANG TẢI (Loading Full Screen)
  if (loading) {
    return (
      <SafeAreaView style={[styles.fullCenterContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Typography variant="bold" style={[styles.loadingText, { color: theme.text }]}>
          Đang tải món…
        </Typography>
      </SafeAreaView>
    );
  }

  // 2. MÀN HÌNH LỖI MẠNG (Network Error Full Screen)
  if (error) {
    return (
      <SafeAreaView style={[styles.fullCenterContainer, { backgroundColor: theme.background }]}>
        <Typography variant="title" style={{ color: theme.error, marginBottom: 8, fontWeight: 'bold' }}>
          {STUDENT.mssv}
        </Typography>
        <Typography style={{ color: theme.text, marginBottom: 28, textAlign: 'center' }}>
          Không tải được dữ liệu món.
        </Typography>
        <ShopButton
          title="Thử lại"
          variant="danger"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </SafeAreaView>
    );
  }

  // 3. MÀN HÌNH CÓ DỮ LIỆU
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* StatusBar cùng màu header - tránh đè lên thanh trạng thái */}
      <StatusBar
        backgroundColor={theme.primary}
        barStyle="light-content"
      />

      {/* (0) Watermark Trên - theo VARIANT.watermarkAtTop */}
      {VARIANT.watermarkAtTop && renderWatermark()}


      {/* (A) Header CAMPUSMART + Slogan + Flash mm:ss */}
      <View style={[styles.headerCard, { backgroundColor: theme.primary }]}>
        <View style={styles.headerTopRow}>
          <Typography variant="title" style={styles.brandTitle}>
            CAMPUSMART
          </Typography>

          {VARIANT.themeControl === 'switch' ? (
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              thumbColor="#FFFFFF"
              trackColor={{ false: '#0B4F4A', true: '#5EEAD4' }}
            />
          ) : (
            <Pressable style={styles.themePillBtn} onPress={toggleTheme}>
              <Typography variant="caption" style={styles.themePillText}>
                {isDark ? '☀️ Sáng' : '🌙 Tối'}
              </Typography>
            </Pressable>
          )}
        </View>

        <View style={styles.headerBottomRow}>
          <Typography variant="caption" style={styles.sloganText}>
            Tiện lợi KTX
          </Typography>

          <Typography variant="bold" style={[styles.flashTimerText, { color: theme.secondary }]}>
            Flash  {isExpired ? '00:00' : formattedTime}
          </Typography>
        </View>
      </View>

      {/* (B) ShopInput tìm kiếm */}
      <View style={styles.searchSection}>
        <ShopInput
          placeholder={`Tìm món, nước, đồ dùng — ${STUDENT.mssv}`}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={[
            styles.searchInputCustom,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
        />
      </View>

      {/* (E) FlatList món lấy từ API - KHÔNG bọc trong ScrollView dọc */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => `${STUDENT.mssv}_${item.id}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* (C) Tấm biển Đặt nhanh · Nhận tại quầy + Ảnh picsum BANNER_IMAGE_ID */}
            <View style={[styles.bannerContainer, { backgroundColor: theme.primary }]}>
              <Image
                source={{ uri: `https://picsum.photos/id/${BANNER_IMAGE_ID}/800/320` }}
                style={styles.bannerImage}
                resizeMode="cover"
                onError={(e) => console.log('Banner error:', e.nativeEvent.error)}
              />
              <View style={styles.bannerOverlay}>
                <Typography variant="title" style={styles.bannerTitle}>
                  Đặt nhanh · Nhận tại quầy
                </Typography>
                <Typography variant="caption" style={styles.bannerSubtitle}>
                  Cửa hàng tiện lợi ký túc xá 24/7
                </Typography>
              </View>
            </View>

            {/* (D) 4 Loại hàng trong tiệm (Chips) */}
            <FlatList
              horizontal
              data={categoriesList}
              keyExtractor={(cat) => cat.id}
              showsHorizontalScrollIndicator={false}
              style={styles.chipList}
              renderItem={({ item: cat }) => {
                const isSelected = selectedChipLabel === cat.label;
                return (
                  <Pressable
                    onPress={() => setSelectedChipLabel(cat.label)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected ? theme.primary : theme.surface,
                        borderColor: isSelected ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Typography
                      style={[
                        styles.chipText,
                        { color: isSelected ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {cat.label}
                    </Typography>
                  </Pressable>
                );
              }}
            />
          </>
        }
        renderItem={({ item }) => (
          /* Bấm cả dòng card HOẶC nút Đặt đều mở Modal */
          <Pressable
            onPress={() => handleOpenModal(item)}
            style={[styles.productCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            {/* Ảnh trái */}
            <View style={styles.avatarBox}>
              <Image
                source={{ uri: item.image }}
                style={styles.productThumb}
                resizeMode="contain"
                onError={(e) => console.log('Thumb error:', e.nativeEvent.error)}
              />
            </View>

            {/* Thông tin món */}
            <View style={styles.productInfo}>
              <Typography variant="bold" numberOfLines={1} style={[styles.productTitle, { color: theme.text }]}>
                {item.title}
              </Typography>
              <Typography variant="bold" style={{ color: theme.primary, marginVertical: 2 }}>
                {item.price.toLocaleString()} đ
              </Typography>
              <Typography variant="caption" style={{ color: theme.textLight }}>
                {item.categoryLabel}
              </Typography>
            </View>

            {/* Nút Đặt */}
            <ShopButton
              title="Đặt"
              onPress={() => handleOpenModal(item)}
              style={styles.orderBtn}
            />
          </Pressable>
        )}
        ListEmptyComponent={
          /* Khi API xong nhưng lọc không ra món */
          <View style={styles.centerBox}>
            <Typography color={theme.textLight}>Không có món phù hợp</Typography>
          </View>
        }
      />

      {/* (0) Watermark Dưới - theo VARIANT (số cuối lẻ → hiện dưới) */}
      {!VARIANT.watermarkAtTop && renderWatermark()}

      {/* Modal Đặt Hàng Phủ Lớp Nền Mờ */}
      <Modal
        visible={!!selectedProduct}
        transparent
        animationType={VARIANT.modalAnimation}
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: isDark ? 1 : 0 }]}>
            {/* Header Watermark trong Modal */}
            <View style={styles.modalWatermark}>
              <Typography variant="caption" style={{ color: theme.primary, fontWeight: 'bold' }}>
                TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{examStamp()}
              </Typography>
            </View>

            {selectedProduct && (
              <View style={styles.modalBody}>
                {/* Ảnh món lớn trên Modal */}
                <View style={styles.modalImageBox}>
                  <Image
                    source={{ uri: selectedProduct.image }}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                </View>

                {/* Tên món */}
                <Typography variant="bold" numberOfLines={2} style={[styles.modalProductTitle, { color: theme.text }]}>
                  {selectedProduct.title}
                </Typography>

                {/* Giá tiền */}
                <Typography variant="bold" style={[styles.modalPriceText, { color: theme.primary }]}>
                  {selectedProduct.price.toLocaleString()} đ
                </Typography>

                {/* Nhãn danh mục */}
                <Typography variant="caption" style={{ color: theme.textLight, marginTop: 2 }}>
                  Danh mục: {selectedProduct.categoryLabel}
                </Typography>

                {/* Mô tả ngắn tối đa 2 dòng */}
                <Typography variant="caption" numberOfLines={2} style={styles.modalDescText}>
                  {selectedProduct.description || 'Mô tả ngắn, tối đa 2 dòng...'}
                </Typography>

                {/* Bộ tăng giảm số lượng (Dùng useReducer ADD / REMOVE) */}
                <View style={styles.quantityRow}>
                  <Pressable style={[styles.qtyMinusBtn, { borderColor: theme.primary }]} onPress={decrement}>
                    <Typography variant="bold" style={{ color: theme.primary, fontSize: 18 }}>−</Typography>
                  </Pressable>
                  <Typography variant="bold" style={[styles.qtyNumber, { color: theme.text }]}>
                    {quantityState.quantity}
                  </Typography>
                  <Pressable style={[styles.qtyPlusBtn, { backgroundColor: theme.primary }]} onPress={increment}>
                    <Typography variant="bold" style={{ color: '#FFFFFF', fontSize: 18 }}>+</Typography>
                  </Pressable>
                </View>

                {/* Nút Xác nhận đặt */}
                <ShopButton
                  title={isExpired ? 'Hết giờ flash-sale' : 'Xác nhận đặt'}
                  disabled={isExpired}
                  onPress={handleConfirmOrder}
                  style={styles.modalConfirmBtn}
                />

                {/* Nút Đóng (Tắt modal, không Alert) */}
                <ShopButton
                  title="Đóng"
                  variant="outline"
                  onPress={() => setSelectedProduct(null)}
                  style={styles.modalCloseBtn}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fullCenterContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  retryBtn: {
    paddingHorizontal: 36,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 160,
  },
  watermarkBar: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  headerCard: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  themePillBtn: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  themePillText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  headerBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  sloganText: {
    color: '#CCFBF1',
    fontSize: 13,
  },
  flashTimerText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchInputCustom: {
    borderRadius: 24,
    paddingHorizontal: 16,
    borderWidth: 1,
    height: 44,
  },
  listContent: {
    paddingBottom: 20,
  },
  bannerContainer: {
    marginHorizontal: 16,
    marginBottom: 14,
    height: 120,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  bannerOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  bannerSubtitle: {
    color: '#CCFBF1',
    fontSize: 12,
    textAlign: 'center',
  },
  chipList: {
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 10,
    minWidth: 72,
    alignItems: 'center',
  },
  chipText: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  avatarBox: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#FEF08A',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    padding: 6,
  },
  productThumb: {
    width: '100%',
    height: '100%',
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  orderBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  modalWatermark: {
    backgroundColor: 'rgba(15, 118, 110, 0.15)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
    alignItems: 'center',
  },
  modalImageBox: {
    width: 170,
    height: 140,
    backgroundColor: '#FEF08A',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginBottom: 12,
  },
  modalImage: {
    width: '100%',
    height: '100%',
  },
  modalProductTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalPriceText: {
    fontSize: 17,
    marginVertical: 4,
    textAlign: 'center',
  },
  modalDescText: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 8,
    lineHeight: 18,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  qtyMinusBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 16,
  },
  qtyPlusBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 10,
  },
  modalCloseBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 24,
  },
});
