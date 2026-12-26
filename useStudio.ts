"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProduct, PRODUCT_IDS } from "@/lib/catalog";
import { constrainLayer, fitLayer } from "@/lib/geometry";
import type { CartItem, PrintAsset, PrintLayer, ProductId, Side, Size, ViewMode } from "@/lib/types";
import { clamp, uid } from "@/lib/utils";

type StudioState = {
  hydrated: boolean;
  productId: ProductId;
  colorId: string;
  size: Size;
  quantity: number;
  side: Side;
  viewMode: ViewMode;
  prints: PrintLayer[];
  assets: PrintAsset[];
  selectedPrintId: string | null;
  step: number;
  cart: CartItem[];
  setStep: (step: number) => void;
  setHydrated: (value: boolean) => void;
  setProduct: (id: ProductId) => void;
  setColor: (id: string) => void;
  setSize: (size: Size) => void;
  setQuantity: (quantity: number) => void;
  setSide: (side: Side) => void;
  setViewMode: (mode: ViewMode) => void;
  selectPrint: (id: string | null) => void;
  addPrint: (asset: PrintAsset) => string;
  updatePrint: (id: string, patch: Partial<PrintLayer>) => void;
  updateAsset: (asset: PrintAsset) => void;
  removePrint: (id: string) => void;
  duplicatePrint: (id: string) => void;
  reorderPrint: (id: string, direction: -1 | 1) => void;
  resetDesign: () => void;
  addToCart: () => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  loadCartItem: (id: string) => void;
  clearCart: () => void;
};

const assetFor = (assets: PrintAsset[], layer: PrintLayer) => assets.find((asset) => asset.id === layer.assetId);

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      productId: "tshirt",
      colorId: "white",
      size: "M",
      quantity: 1,
      side: "front",
      viewMode: "3d",
      prints: [],
      assets: [],
      selectedPrintId: null,
      step: 0,
      cart: [],
      setStep: (step) => set({ step: clamp(Math.round(step), 0, 2) }),
      setHydrated: (hydrated) => set({ hydrated }),
      setProduct: (productId) => {
        const state = get();
        const product = getProduct(productId);
        const prints = state.prints.map((layer) => fitLayer(layer, assetFor(state.assets, layer), productId));
        set({
          productId,
          colorId: product.colors.some((color) => color.id === state.colorId) ? state.colorId : product.colors[0].id,
          prints,
        });
      },
      setColor: (colorId) => set({ colorId }),
      setSize: (size) => set({ size }),
      setQuantity: (quantity) => set({ quantity: Number.isFinite(quantity) ? clamp(Math.round(quantity), 1, 14) : 1 }),
      setSide: (side) => set({ side, selectedPrintId: null }),
      setViewMode: (viewMode) => set({ viewMode }),
      selectPrint: (selectedPrintId) => set({ selectedPrintId }),
      addPrint: (asset) => {
        const state = get();
        if (state.prints.length >= 12) throw new Error("В одном макете может быть до 12 принтов");
        const id = uid("print");
        const y = 43;
        const layer: PrintLayer = {
          id,
          assetId: asset.id,
          name: asset.name,
          side: state.side,
          x: state.productId === "joggers" ? 37 : 50,
          y,
          width: state.productId === "joggers" ? 18 : 28,
          rotation: 0,
          opacity: 1,
        };
        const fitted = fitLayer(layer, asset, state.productId);
        set({
          assets: [...state.assets.filter((item) => item.id !== asset.id), asset],
          prints: [...state.prints, fitted],
          selectedPrintId: id,
        });
        return id;
      },
      updatePrint: (id, patch) => {
        const state = get();
        set({
          prints: state.prints.map((layer) => {
            if (layer.id !== id) return layer;
            const candidate = { ...layer, ...patch, id: layer.id, assetId: layer.assetId };
            if (patch.opacity !== undefined && Object.keys(patch).length === 1) return candidate;
            return constrainLayer(layer, candidate, assetFor(state.assets, layer), state.productId);
          }),
        });
      },
      updateAsset: (nextAsset) => {
        const state = get();
        const assets = state.assets.map((asset) => (asset.id === nextAsset.id ? nextAsset : asset));
        const prints = state.prints.map((layer) =>
          layer.assetId === nextAsset.id ? fitLayer(layer, nextAsset, state.productId) : layer,
        );
        set({ assets, prints });
      },
      removePrint: (id) => {
        const state = get();
        const removed = state.prints.find((layer) => layer.id === id);
        const prints = state.prints.filter((layer) => layer.id !== id);
        const assets = removed && !prints.some((layer) => layer.assetId === removed.assetId)
          ? state.assets.filter((asset) => asset.id !== removed.assetId)
          : state.assets;
        set({ prints, assets, selectedPrintId: state.selectedPrintId === id ? null : state.selectedPrintId });
      },
      duplicatePrint: (id) => {
        const state = get();
        const source = state.prints.find((layer) => layer.id === id);
        if (!source || state.prints.length >= 12) return;
        const clone = { ...source, id: uid("print"), name: `${source.name} · копия`, x: source.x + 4, y: source.y + 4 };
        const fitted = constrainLayer(source, clone, assetFor(state.assets, source), state.productId);
        set({ prints: [...state.prints, { ...fitted, id: clone.id, name: clone.name }], selectedPrintId: clone.id });
      },
      reorderPrint: (id, direction) => {
        const prints = [...get().prints];
        const index = prints.findIndex((layer) => layer.id === id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= prints.length) return;
        [prints[index], prints[target]] = [prints[target], prints[index]];
        set({ prints });
      },
      resetDesign: () => set({ prints: [], assets: [], selectedPrintId: null, quantity: 1, side: "front", step: 0 }),
      addToCart: () => {
        const state = get();
        const usedAssetIds = new Set(state.prints.map((layer) => layer.assetId));
        const item: CartItem = {
          id: uid("cart"),
          createdAt: Date.now(),
          productId: state.productId,
          colorId: state.colorId,
          size: state.size,
          quantity: state.quantity,
          prints: state.prints.map((layer) => ({ ...layer })),
          assets: state.assets.filter((asset) => usedAssetIds.has(asset.id)).map((asset) => ({ ...asset })),
        };
        set({ cart: [...state.cart, item] });
      },
      updateCartQuantity: (id, quantity) => set({
        cart: get().cart.map((item) => item.id === id ? { ...item, quantity: Number.isFinite(quantity) ? clamp(Math.round(quantity), 1, 14) : 1 } : item),
      }),
      removeFromCart: (id) => set({ cart: get().cart.filter((item) => item.id !== id) }),
      loadCartItem: (id) => {
        const item = get().cart.find((cartItem) => cartItem.id === id);
        if (!item) return;
        set({
          productId: item.productId,
          colorId: item.colorId,
          size: item.size,
          quantity: item.quantity,
          prints: item.prints.map((layer) => ({ ...layer })),
          assets: item.assets.map((asset) => ({ ...asset })),
          selectedPrintId: null,
          side: "front",
          viewMode: "3d",
          step: 2,
        });
      },
      clearCart: () => set({ cart: [] }),
    }),
    {
      name: "custom-lab-studio-v1",
      version: 2,
      migrate: (persistedState) => {
        const saved = persistedState as Partial<StudioState>;
        const productId = PRODUCT_IDS.includes(saved.productId as ProductId) ? saved.productId as ProductId : "tshirt";
        return {
          ...saved,
          productId,
          colorId: productId === saved.productId ? saved.colorId : "white",
          cart: (saved.cart ?? []).filter((item) => PRODUCT_IDS.includes(item.productId)),
        } as StudioState;
      },
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        productId: state.productId,
        colorId: state.colorId,
        size: state.size,
        quantity: state.quantity,
        side: state.side,
        viewMode: state.viewMode,
        prints: state.prints,
        assets: state.assets,
        step: state.step,
        cart: state.cart,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
