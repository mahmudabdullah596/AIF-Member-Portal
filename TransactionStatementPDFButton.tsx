import React, { useRef, useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Member, Transaction } from './types';

interface TransactionStatementPDFButtonProps {
  member: Member;
  transactions: Transaction[];
  className?: string;
  label?: string;
}

function toBanglaNum(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)]);
}

export const TransactionStatementPDFButton: React.FC<TransactionStatementPDFButtonProps> = ({
  member,
  transactions,
  className = '',
  label = 'সর্বমোট স্টেটমেন্ট (PDF)',
}) => {
  const statementRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const totalDepositAmount = transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const generatedDate = new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleDownloadStatementPDF = async () => {
    if (!statementRef.current || isExporting) return;
    try {
      setIsExporting(true);

      // Give browser a moment to render fonts/images cleanly
      await new Promise((resolve) => setTimeout(resolve, 120));

      const canvas = await html2canvas(statementRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 820,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const contentWidth = pageWidth - margin * 2;
      const contentHeight = (canvas.height * contentWidth) / canvas.width;

      let heightLeft = contentHeight;
      let position = margin;

      pdf.addImage(imgData, 'PNG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = heightLeft - contentHeight + margin;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
        heightLeft -= pageHeight - margin * 2;
      }

      pdf.save(`Al_Ittehad_Statement_${member.id}.pdf`);
    } catch (error) {
      console.error('Statement PDF export error:', error);
      alert('স্টেটমেন্ট PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleDownloadStatementPDF}
        disabled={isExporting}
        className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer ${className}`}
        title="সম্পূর্ণ লেনদেন স্টেটমেন্ট PDF ডাউনলোড করুন"
      >
        {isExporting ? (
          <>
            <Loader2 size={14} className="animate-spin shrink-0" />
            <span>PDF তৈরি হচ্ছে...</span>
          </>
        ) : (
          <>
            <Download size={14} className="shrink-0" />
            <span>{label}</span>
          </>
        )}
      </button>

      {/* Offscreen A4 Printable Statement Layout */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          width: '794px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: "'Hind Siliguri', 'Kalpurush', sans-serif",
          zIndex: -1,
        }}
      >
        <div ref={statementRef} style={{ padding: '32px', backgroundColor: '#ffffff' }}>
          {/* Official Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '3px solid #059669',
              paddingBottom: '16px',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <img
                src="/AIF-logo2.png"
                alt="Logo"
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '14px',
                  objectFit: 'contain',
                  border: '1px solid #d1fae5',
                  padding: '4px',
                  backgroundColor: '#ffffff',
                }}
              />
              <div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#064e3b' }}>
                  আল ইত্তেহাদ ফোরাম
                </div>
                <div style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                  ঐক্য, সঞ্চয় ও পারস্পরিক সমৃদ্ধি — সদস্য লেনদেন স্টেটমেন্ট
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#ecfdf5',
                  color: '#065f46',
                  border: '1px solid #a7f3d0',
                  borderRadius: '8px',
                  padding: '5px 12px',
                  fontSize: '12px',
                  fontWeight: 800,
                }}
              >
                <FileText size={14} />
                <span>সর্বমোট স্টেটমেন্ট</span>
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                ইস্যু তারিখ: {generatedDate}
              </div>
            </div>
          </div>

          {/* Member Details Card */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '14px 18px',
              marginBottom: '18px',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>সদস্যের নাম ও আইডি</div>
              <div style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', marginTop: '2px' }}>
                {member.name}{' '}
                <span style={{ fontSize: '13px', color: '#059669', fontWeight: 800 }}>({member.id})</span>
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '12px', color: '#334155', lineHeight: 1.7 }}>
              <div>
                <strong>মোবাইল:</strong> {member.phone || 'প্রযোজ্য নয়'}
              </div>
              <div>
                <strong>যোগদানের তারিখ:</strong> {member.joiningDate}
              </div>
            </div>
          </div>

          {/* Financial Overview Ribbon */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '10px',
              marginBottom: '22px',
            }}
          >
            <div
              style={{
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#047857', fontWeight: 800 }}>মোট সঞ্চয় জমা</div>
              <div style={{ fontSize: '17px', color: '#064e3b', fontWeight: 900, marginTop: '4px' }}>
                ৳{toBanglaNum((member.totalSaved || 0).toLocaleString())}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#b45309', fontWeight: 800 }}>লভ্যাংশ অংশ</div>
              <div style={{ fontSize: '17px', color: '#92400e', fontWeight: 900, marginTop: '4px' }}>
                ৳{toBanglaNum((member.profitShare || 0).toLocaleString())}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#475569', fontWeight: 800 }}>মাসিক সঞ্চয় হার</div>
              <div style={{ fontSize: '17px', color: '#0f172a', fontWeight: 900, marginTop: '4px' }}>
                ৳{toBanglaNum((member.monthlySavings || 0).toLocaleString())}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#fff1f2',
                border: '1px solid #fecdd3',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#be123c', fontWeight: 800 }}>বর্তমান বকেয়া</div>
              <div style={{ fontSize: '17px', color: '#9f1239', fontWeight: 900, marginTop: '4px' }}>
                ৳{toBanglaNum((member.totalDue || 0).toLocaleString())}
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#064e3b', marginBottom: '10px' }}>
              সকল লেনদেনের বিস্তারিত বিবরণ ({toBanglaNum(transactions.length)}টি রেকর্ড)
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ backgroundColor: '#064e3b', color: '#ffffff' }}>
                  <th style={{ padding: '9px 10px', textAlign: 'left', border: '1px solid #064e3b' }}>নং</th>
                  <th style={{ padding: '9px 10px', textAlign: 'left', border: '1px solid #064e3b' }}>তারিখ</th>
                  <th style={{ padding: '9px 10px', textAlign: 'left', border: '1px solid #064e3b' }}>বিবরণ</th>
                  <th style={{ padding: '9px 10px', textAlign: 'left', border: '1px solid #064e3b' }}>রশিদ / TrxID</th>
                  <th style={{ padding: '9px 10px', textAlign: 'right', border: '1px solid #064e3b' }}>পরিমাণ (৳)</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, index) => (
                  <tr
                    key={t.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                    }}
                  >
                    <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontWeight: 700 }}>
                      {toBanglaNum(index + 1)}
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', whiteSpace: 'nowrap' }}>
                      {t.date}
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontWeight: 600 }}>
                      {t.description}
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: '11px' }}>
                      {t.receiptNo || t.trxId || '—'}
                    </td>
                    <td
                      style={{
                        padding: '8px 10px',
                        border: '1px solid #e2e8f0',
                        textAlign: 'right',
                        fontWeight: 800,
                        color: t.type === 'deposit' ? '#059669' : '#1d4ed8',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      ৳{toBanglaNum((t.amount || 0).toLocaleString())}
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ padding: '20px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}
                    >
                      কোনো লেনদেন রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
              {transactions.length > 0 && (
                <tfoot>
                  <tr style={{ backgroundColor: '#ecfdf5', fontWeight: 900 }}>
                    <td colSpan={4} style={{ padding: '10px', border: '1px solid #a7f3d0', textAlign: 'right', color: '#064e3b' }}>
                      নথিভুক্ত সর্বমোট জমা পরিমাণ:
                    </td>
                    <td style={{ padding: '10px', border: '1px solid #a7f3d0', textAlign: 'right', color: '#064e3b', fontSize: '14px' }}>
                      ৳{toBanglaNum(totalDepositAmount.toLocaleString())}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Official Footer */}
          <div
            style={{
              marginTop: '24px',
              paddingTop: '12px',
              borderTop: '1px dashed #cbd5e1',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              color: '#64748b',
            }}
          >
            <span>আল ইত্তেহাদ ফোরাম — স্বয়ংক্রিয় ডিজিটাল স্টেটমেন্ট</span>
            <span>অনলাইন পোর্টাল: https://aif-member-portal.vercel.app</span>
          </div>
        </div>
      </div>
    </>
  );
};
