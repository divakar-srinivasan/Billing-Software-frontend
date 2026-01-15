import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import receiptLogo from '../assets/icon.png';

/* ---------- PRICE HELPER ---------- */
const getEffectivePrice = (discountedPrice, actualPrice) =>
  discountedPrice ?? actualPrice;

const Bill = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const bill = location.state?.bill;

  useEffect(() => {
    if (!bill) {
      navigate('/billing');
      return;
    }

    const printTimer = setTimeout(() => {
      window.print();
    }, 100);

    const handleAfterPrint = () => {
      navigate('/billing');
    };

    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      clearTimeout(printTimer);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [bill, navigate]);

  if (!bill) return null;

  return (
    <div
      className="relative w-80mm mx-auto my-5 p-4 bg-white text-black font-mono text-xs leading-relaxed
                 border border-gray-300 shadow-md
                 print:my-0 print:mx-0 print:p-2 print:shadow-none print:border-0"
    >

      {/* ---------- WATERMARK (ADDED) ---------- */}
      <img
        src={receiptLogo}
        alt="Receipt Watermark"
        className="
          absolute inset-0 m-auto
          w-44
          opacity-[0.2]
          pointer-events-none
          select-none
          grayscale
          print:opacity-[0.06]
        "
      />

      {/* Store Header */}
      <div className="text-center mb-2 pb-1 border-b border-dashed border-gray-400 print:border-gray-900">
        <img
          src={receiptLogo}
          alt="Store Logo"
          className="mx-auto mb-4 h-18 object-contain print:h-10 grayscale contrast-125"
        />
        <p className="text-xs text-gray-700 print:text-black">
          Andikarai, Salem , Tamil Nadu
        </p>
        <p className="text-xs text-gray-700 print:text-black">
          Ph: 9524732342
        </p>
      </div>

      {/* Bill Details */}
      <div className="text-xs mb-2">
        <div className="flex justify-between mb-1">
          <span>Bill No:</span>
          <span>{bill.billNo}</span>
        </div>
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{bill.date}</span>
        </div>
      </div>

      {/* Separator */}
      <div className="border-t border-dashed border-gray-400 my-2 print:border-gray-900"></div>

      {/* Items Header */}
      <div className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] font-bold text-xs mb-1">
        <span>SN</span>
        <span>ITEM</span>
        <span className="text-center">QTY</span>
        <span className="text-right">MRP</span>
        <span className="text-right">OFFER</span>
        <span className="text-right">AMOUNT</span>
      </div>

      {/* Items List */}
      <div className="mb-2 space-y-1">
        {bill.items.map((item, i) => {
          const effectivePrice = getEffectivePrice(
            item.discountedPrice,
            item.actualPrice
          );

          const priceUnit =
            item.saleType === "WEIGHT" ? "/kg" : `/${item.unit}`;

          return (
            <div
              key={i}
  className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] text-xs leading-tight print:page-break-inside-avoid"
            >
              <span>{i + 1}</span>

              <span className="pr-1 wrap-break-words">
                {item.name}
              </span>

              <span className="text-center whitespace-nowrap">
                {typeof item.quantity === "number"
                  ? item.quantity % 1 === 0
                    ? item.quantity
                    : item.quantity.toFixed(2)
                  : item.quantity}
                {item.unit}
              </span>

              <span className="text-right tabular-nums line-through text-gray-400 whitespace-nowrap">
                ₹{item.actualPrice}
                {priceUnit}
              </span>

              <span className="text-right tabular-nums whitespace-nowrap">
                ₹{effectivePrice}
                {priceUnit}
              </span>

              <span className="text-right tabular-nums whitespace-nowrap">
                ₹{item.lineTotal.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Separator */}
      <div className="border-t border-dashed border-gray-400 my-2 print:border-gray-900"></div>

      {/* Total */}
      <div className="flex justify-between font-bold text-sm my-1">
        <span>TOTAL</span>
        <span className="tabular-nums">
          ₹{bill.total.toFixed(2)}
        </span>
      </div>

      {/* Separator */}
      <div className="border-t border-dashed border-gray-400 my-2 print:border-gray-900"></div>

      {/* Footer */}
      <div className="text-center text-xs mt-2">
        <p>உங்கள் ஆதரவுக்கு மிக்க நன்றி!</p>
        <p>மீண்டும் வருக 🙏</p>
      </div>


      {/* Screen-only Back Button */}
      <div className="text-center mt-4 print:hidden">
        <button
          onClick={() => navigate("/billing")}
          className="px-5 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 transition-colors"
        >
          ← Back to Billing
        </button>
      </div>
    </div>
  );
};

export default Bill;
