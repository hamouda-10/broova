import React from 'react';
import { CalendarCheck2, MapPin, ShieldCheck, Sparkles } from 'lucide-react';

export const HowItWorksFooter: React.FC = () => {
  return (
    <>
      {/* How Rental Works + Branches in Egypt */}
      <section id="how-it-works" className="w-full bg-[#F2E1D8] border-t border-[#E3CFC6] py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#B88068] mb-2">
              تجربة تأجير مصممة لراحتكِ في مصر
            </p>
            <h2 className="font-ruqaa text-3xl sm:text-5xl font-bold text-[#2B1813] leading-tight">
              ثلاث خطوات بسيطة لإطلالة استثنائية
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#E3CFC6]">
            <div>
              <div className="flex items-center gap-2 text-[#B88068] mb-3">
                <CalendarCheck2 className="w-5 h-5" />
                <span className="font-ruqaa text-2xl font-bold text-[#2B1813]">٠١. اختاري الفستان والموعد</span>
              </div>
              <p className="text-sm text-[#3A2620]/85 leading-relaxed">
                استعرضي الفساتين على الحامل التفاعلي أو استخدمي البحث المتقدم حسب المناسبة واللون والمقاس، وحددي تاريخ سهرتكِ ومدة الإيجار (٣ أو ٥ أو ٧ أيام).
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[#B88068] mb-3">
                <Sparkles className="w-5 h-5" />
                <span className="font-ruqaa text-2xl font-bold text-[#2B1813]">٠٢. بروفة مجانية أو توصيل للمنزل</span>
              </div>
              <p className="text-sm text-[#3A2620]/85 leading-relaxed">
                تفضلي ببروفة خاصة مع تعديل مقاس خفيف مجاناً في فروعنا بالزمالك والتجمع الخامس، أو نرسل لكِ الفستان معقماً ومكوياً بالبخار حتى باب بيتكِ في كل محافظات مصر.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[#B88068] mb-3">
                <ShieldCheck className="w-5 h-5" />
                <span className="font-ruqaa text-2xl font-bold text-[#2B1813]">٠٣. تألقي واتركي التنظيف علينا</span>
              </div>
              <p className="text-sm text-[#3A2620]/85 leading-relaxed">
                بعد المناسبة تستلم مندوبتنا الفستان من باب المنزل ويُرد مبلغ التأمين كاملاً فور الفحص عبر إنستاباي أو فودافون كاش أو كاش، مع شمول التنظيف الجاف بالكامل.
              </p>
            </div>
          </div>

          {/* Branches & Egyptian Payment Trust Line */}
          <div
            id="branches"
            className="mt-14 pt-8 border-t border-[#E3CFC6] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-[#2B1813]">
                <MapPin className="w-4 h-4 text-[#B88068]" />
                <h3 className="font-ruqaa text-2xl font-bold">فروع أتيليه بِيرليه في مصر</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-xs leading-relaxed text-[#3A2620]">
                <div>
                  <strong className="block text-sm text-[#1E1310] mb-0.5">فرع الزمالك</strong>
                  <span>١٨ شارع البرازيل، الزمالك، القاهرة · يومياً ١١ ص – ١٠ م</span>
                </div>
                <div>
                  <strong className="block text-sm text-[#1E1310] mb-0.5">فرع التجمع الخامس</strong>
                  <span>شارع التسعين الشمالي، القاهرة الجديدة · يومياً ١٢ ظ – ١١ م</span>
                </div>
                <div>
                  <strong className="block text-sm text-[#1E1310] mb-0.5">الشحن لجميع المحافظات</strong>
                  <span>توصيل مؤمّن للإسكندرية، الدلتا، الصعيد، الساحل والبحر الأحمر</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2.5 lg:border-r lg:border-[#E3CFC6] lg:pr-8">
              <h3 className="font-ruqaa text-2xl font-bold text-[#2B1813]">وسائل الدفع المعتمدة بمصر</h3>
              <p className="text-xs text-[#8A6F66] leading-relaxed">
                إنستاباي (InstaPay) · فودافون كاش · اتصالات وأورنج كاش · فوري (Fawry) · بطاقات ميزة وفيزا وماستركارد · الدفع نقداً عند الاستلام.
              </p>
              <p className="text-xs font-semibold text-[#3A2620] tabular-nums pt-1">
                للحجز السريع والاستفسار عبر واتساب: <span dir="ltr">0109 842 1500</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Quiet Footer */}
      <footer className="w-full bg-[#2B1813] text-[#F2E1D8] py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-ruqaa text-2xl text-[#F2BDB6]">بِيرليه</span>
            <span className="text-[#F2E1D8]/70">أتيليه تأجير فساتين السهرة والزفاف في مصر</span>
          </div>
          <div className="text-[#F2E1D8]/65">
            © {new Date().getFullYear()} أتيليه بِيرليه مصر · جميع الحقوق محفوظة
          </div>
        </div>
      </footer>
    </>
  );
};
