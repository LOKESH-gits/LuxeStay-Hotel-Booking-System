import { formatCurrency } from '../../utils/format'

export default function PriceSummary({ nights, pricePerNight, roomPrice, tax, serviceFee, discount, total, couponCode }) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between text-ink-500 dark:text-ivory-300">
        <span>{formatCurrency(pricePerNight)} × {nights} night{nights === 1 ? '' : 's'}</span>
        <span>{formatCurrency(roomPrice)}</span>
      </div>
      <div className="flex justify-between text-ink-500 dark:text-ivory-300">
        <span>Taxes (12%)</span>
        <span>{formatCurrency(tax)}</span>
      </div>
      <div className="flex justify-between text-ink-500 dark:text-ivory-300">
        <span>Service fee (3%)</span>
        <span>{formatCurrency(serviceFee)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-pine-600 dark:text-pine-300">
          <span>Discount {couponCode ? `(${couponCode})` : ''}</span>
          <span>−{formatCurrency(discount)}</span>
        </div>
      )}
      <div className="mt-2 flex justify-between border-t border-ink-100 pt-2 text-base font-semibold text-ink-800 dark:border-ink-600 dark:text-ivory-100">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  )
}
