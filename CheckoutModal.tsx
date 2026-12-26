"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MapPin, Send } from "lucide-react";
import { DELIVERY_OPTIONS } from "@/lib/catalog";
import { calculateRetailPrice, formatPrice } from "@/lib/pricing";
import { checkoutSchema, type CheckoutValues } from "@/lib/validation";
import { useStudio } from "@/store/useStudio";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function CheckoutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cart = useStudio((state) => state.cart);
  const clearCart = useStudio((state) => state.clearCart);
  const [success, setSuccess] = useState<{ number: string; total: number }>();
  const toast = useToast();
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: "", phone: "", city: "Бузулук", address: "", delivery: "pickup", comment: "" },
  });
  const delivery = useWatch({ control, name: "delivery" });
  const deliveryPrice = DELIVERY_OPTIONS.find((option) => option.id === delivery)?.price ?? 0;
  const itemsTotal = cart.reduce((sum, item) => sum + calculateRetailPrice(item).total, 0);
  const total = itemsTotal + deliveryPrice;

  const submit = handleSubmit(async (customer) => {
    try {
      const items = cart.map(({ productId, colorId, size, quantity, prints, assets }) => ({ productId, colorId, size, quantity, prints, assets }));
      const response = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer, items }) });
      const result = await response.json() as { orderNumber?: string; total?: number; error?: string };
      if (!response.ok || !result.orderNumber) throw new Error(result.error ?? "Сервер не принял заказ");
      setSuccess({ number: result.orderNumber, total: result.total ?? total });
      clearCart(); reset();
    } catch (error) {
      toast({ kind: "error", message: "Заказ не отправлен", detail: error instanceof Error ? error.message : "Проверьте соединение. Корзина сохранена.", duration: 7000 });
    }
  });

  const close = () => { setSuccess(undefined); onClose(); };

  return (
    <Modal open={open} onClose={close} title={success ? "Заказ принят" : "Оформление заказа"} description={success ? "Макет и контактные данные сохранены." : `${cart.length} поз. · печать 24–48 часов после согласования`} className="sm:max-w-2xl">
      {success ? (
        <div className="py-5 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-lime/10 text-lime"><CheckCircle2 className="size-8" /></span>
          <p className="mt-5 text-xs uppercase tracking-[0.15em] text-muted">Номер заказа</p><p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{success.number}</p>
          <p className="mt-3 text-sm text-muted">Сумма: <span className="font-semibold text-foreground">{formatPrice(success.total)}</span></p>
          <p className="mx-auto mt-4 max-w-md text-xs leading-6 text-muted">Менеджер проверит исходники и свяжется по указанному телефону. Печать начинается после подтверждения макета; срок 24–48 часов отсчитывается с этого момента.</p>
          <Button className="mt-6" onClick={close}>Вернуться в конструктор</Button>
        </div>
      ) : (
        <form onSubmit={(event) => void submit(event)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="field-label">Имя *</span><input className="field" autoComplete="name" placeholder="Как к вам обращаться" {...register("name")} />{errors.name && <span className="field-error">{errors.name.message}</span>}</label>
            <label><span className="field-label">Телефон *</span><input className="field" type="tel" autoComplete="tel" placeholder="+7 900 000-00-00" {...register("phone")} />{errors.phone && <span className="field-error">{errors.phone.message}</span>}</label>
          </div>
          <fieldset><legend className="field-label">Способ получения *</legend><div className="grid gap-2">{DELIVERY_OPTIONS.map((option) => <label key={option.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${delivery === option.id ? "border-lime/55 bg-lime/[0.05]" : "border-line bg-surface"}`}><input type="radio" value={option.id} {...register("delivery")} className="mt-1 accent-[#b6ff3b]" /><span className="flex-1"><span className="block text-xs font-semibold">{option.name}</span><span className="mt-1 block text-[10px] text-muted">{option.detail}</span></span><span className="text-xs font-semibold">{option.price ? formatPrice(option.price) : "0 ₽"}</span></label>)}</div></fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="field-label">Город *</span><input className="field" autoComplete="address-level2" {...register("city")} />{errors.city && <span className="field-error">{errors.city.message}</span>}</label>
            <label><span className="field-label">{delivery === "pickup" ? "Адрес / комментарий" : "Адрес доставки *"}</span><input className="field" autoComplete="street-address" placeholder={delivery === "pickup" ? "Необязательно" : "Улица, дом, квартира"} {...register("address")} />{errors.address && <span className="field-error">{errors.address.message}</span>}</label>
          </div>
          {delivery === "pickup" && <p className="flex items-center gap-2 rounded-xl bg-sky/[0.06] p-3 text-[11px] text-sky"><MapPin className="size-4" />Самовывоз: Бузулук, ул. Ленина, 42. Перед визитом предупредим о готовности.</p>}
          <label><span className="field-label">Комментарий к заказу</span><textarea className="field min-h-20" maxLength={600} placeholder="Пожелания к печати, удобное время звонка" {...register("comment")} /></label>
          <div className="rounded-2xl border border-line bg-surface p-4 text-xs"><div className="flex justify-between text-muted"><span>Изделия и печать</span><span>{formatPrice(itemsTotal)}</span></div><div className="mt-2 flex justify-between text-muted"><span>Получение</span><span>{formatPrice(deliveryPrice)}</span></div><div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-bold"><span>Итого</span><span>{formatPrice(total)}</span></div></div>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={!cart.length}><Send className="size-4" />Подтвердить заказ · {formatPrice(total)}</Button>
          <p className="text-center text-[10px] leading-4 text-muted">Нажимая кнопку, вы соглашаетесь на обработку данных для выполнения заказа. Оплата — после проверки макета менеджером.</p>
        </form>
      )}
    </Modal>
  );
}
