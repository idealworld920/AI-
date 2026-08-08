#!/bin/bash
sed -i '/<div$/,/<\/div>/ {
  /<\/div>/ {
    a\
                  {m.crisis_level === "CRISIS" && (\
                    <div className="mt-2 text-xs md:text-sm p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 flex flex-col gap-1">\
                      <div className="font-semibold flex items-center gap-1.5">\
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>\
                        {lang === "ko" ? "위기 상담 안내" : lang === "ja" ? "危機の相談窓口" : "Crisis Support Resources"}\
                      </div>\
                      <div className="opacity-90">\
                        {lang === "ko" && <div>자살예방상담전화 <strong>109</strong> (24시간)<br/>정신건강상담전화 <strong>1577-0199</strong></div>}\
                        {lang === "ja" && <div>よりそいホットライン <strong>0120-279-338</strong> (24時間)<br/>緊急時は <strong>110</strong> または <strong>119</strong></div>}\
                        {lang === "en" && <div>Suicide & Crisis Lifeline: Call or text <strong>988</strong> (24/7)<br/>Emergency: <strong>911</strong></div>}\
                      </div>\
                    </div>\
                  )}
  }
}' src/App.tsx
