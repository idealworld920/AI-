/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Legal / policy documents shown inside the app (signup terms, login footer links).
// Each document is provided per supported language (ko / en / ja).

export type LegalDocId =
  | 'privacy'      // 개인정보 처리방침
  | 'terms'        // 서비스 이용약관
  | 'aiTraining'   // AI 훈련 데이터 활용 방침 (익명화)
  | 'marketing'    // 마케팅 정보 수신 동의
  | 'anonymity';   // 익명성 보장 방침

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalDoc {
  title: string;
  effectiveDate: string;
  intro: string;
  sections: LegalSection[];
}

const EFFECTIVE_DATE_KO = '시행일: 2026년 6월 15일';
const EFFECTIVE_DATE_EN = 'Effective date: June 15, 2026';
const EFFECTIVE_DATE_JA = '施行日: 2026年6月15日';

const ko: Record<LegalDocId, LegalDoc> = {
  privacy: {
    title: '개인정보 처리방침',
    effectiveDate: EFFECTIVE_DATE_KO,
    intro:
      '오브 이안(Orb-Ean, 이하 “서비스”)은 이용자의 개인정보를 무엇보다 소중하게 생각하며, 「개인정보 보호법」 등 관련 법령을 준수합니다. 본 방침은 서비스가 어떤 정보를 수집하고, 어떻게 이용·보관·파기하는지를 설명합니다.',
    sections: [
      {
        heading: '1. 수집하는 개인정보 항목',
        body: [
          '• 필수: 닉네임(익명), 아바타 선택값, 로그인 식별자, 비밀번호(암호화 저장).',
          '• 자동 수집: 접속 기기 정보, 앱 설정값(테마·글꼴 등), 서비스 이용 기록.',
          '• 대화 내용: 이용자가 입력한 감정·고민 텍스트. 단말기에 우선 암호화되어 저장되며, AI 응답 생성을 위해서만 사용됩니다.',
        ],
      },
      {
        heading: '2. 개인정보의 이용 목적',
        body: [
          '• 회원 식별 및 서비스 제공, 본인 확인.',
          '• AI 감정 분석 및 맞춤형 대화 응답 제공.',
          '• 서비스 품질 개선 및 오류 분석, 부정 이용 방지.',
          '• 법령상 의무 이행 및 분쟁 대응.',
        ],
      },
      {
        heading: '3. 보관 및 파기',
        body: [
          '• 대화 내용은 단말기에 암호화되어 보관되며, 이용자가 삭제하거나 회원 탈퇴 시 지체 없이 파기됩니다.',
          '• 회원 정보는 탈퇴 즉시 파기하되, 관련 법령이 보존을 요구하는 경우 해당 기간 동안만 분리 보관합니다.',
        ],
      },
      {
        heading: '4. 제3자 제공 및 위탁',
        body: [
          '• 서비스는 이용자의 개인정보를 원칙적으로 외부에 제공하지 않습니다.',
          '• AI 응답 생성을 위해 필요한 최소한의 데이터가 처리 위탁사(클라우드/모델 제공자)에 전달될 수 있으며, 이 경우 식별 정보는 제거되거나 가명 처리됩니다.',
        ],
      },
      {
        heading: '5. 이용자의 권리',
        body: [
          '• 이용자는 언제든지 자신의 개인정보 열람·정정·삭제·처리정지를 요청할 수 있습니다.',
          '• 설정 메뉴에서 직접 데이터를 삭제하거나 회원 탈퇴를 진행할 수 있습니다.',
        ],
      },
      {
        heading: '6. 개인정보 보호책임자 및 문의',
        body: [
          '• 개인정보 관련 문의는 설정 > 지원 및 관리 메뉴의 신고/문의 기능을 통해 접수할 수 있습니다.',
        ],
      },
    ],
  },
  terms: {
    title: '서비스 이용약관',
    effectiveDate: EFFECTIVE_DATE_KO,
    intro:
      '본 약관은 오브 이안(Orb-Ean) 서비스의 이용 조건과 이용자·운영자 간의 권리·의무를 규정합니다. 서비스를 이용함으로써 이용자는 본 약관에 동의한 것으로 봅니다.',
    sections: [
      {
        heading: '제1조 (목적)',
        body: [
          '본 약관은 서비스가 제공하는 AI 감정 케어 및 대화 서비스의 이용과 관련하여 필요한 사항을 규정함을 목적으로 합니다.',
        ],
      },
      {
        heading: '제2조 (서비스의 내용)',
        body: [
          '• 서비스는 AI 기반 감정 분석 및 대화, 감정 리포트, 커뮤니티 등 부가 기능을 제공합니다.',
          '• 서비스는 의료 행위가 아니며, 진단·치료를 대체하지 않습니다. 위급한 상황에서는 반드시 전문기관(예: 정신건강 위기상담 전화)의 도움을 받아야 합니다.',
        ],
      },
      {
        heading: '제3조 (이용자의 의무)',
        body: [
          '• 이용자는 타인의 권리를 침해하거나 법령에 위반되는 내용을 입력해서는 안 됩니다.',
          '• 계정 및 비밀번호 관리 책임은 이용자에게 있습니다.',
        ],
      },
      {
        heading: '제4조 (유료 서비스 및 결제)',
        body: [
          '• 일부 기능(프리미엄, 코인 등)은 유료로 제공되며, 결제·환불은 관련 법령 및 앱 마켓 정책을 따릅니다.',
        ],
      },
      {
        heading: '제5조 (책임의 제한)',
        body: [
          '• 서비스는 AI 응답의 정확성·적합성을 보증하지 않으며, 이를 신뢰하여 발생한 결과에 대해 법령이 허용하는 범위 내에서 책임을 제한합니다.',
        ],
      },
      {
        heading: '제6조 (약관의 변경)',
        body: [
          '• 약관이 변경되는 경우 시행일 및 변경 사유를 앱 내 공지를 통해 사전 안내합니다.',
        ],
      },
    ],
  },
  aiTraining: {
    title: 'AI 훈련 데이터 활용 방침 (익명화)',
    effectiveDate: EFFECTIVE_DATE_KO,
    intro:
      '서비스는 더 따뜻하고 정확한 AI를 만들기 위해, 익명화된 대화 데이터를 모델 학습에 활용할 수 있습니다. 본 방침은 그 범위와 보호 조치를 설명합니다.',
    sections: [
      {
        heading: '1. 익명화 처리',
        body: [
          '• 학습에 사용되기 전, 닉네임·연락처·기기 식별자 등 개인을 특정할 수 있는 정보는 모두 제거되거나 가명 처리됩니다.',
          '• 익명화된 데이터는 특정 개인과 다시 연결되지 않도록 관리됩니다.',
        ],
      },
      {
        heading: '2. 활용 목적',
        body: [
          '• 감정 분석 정확도 향상 및 응답 품질 개선.',
          '• 부적절·위험 표현 탐지 모델 강화.',
          '• 서비스 품질 통계 및 연구.',
        ],
      },
      {
        heading: '3. 이용자의 선택권',
        body: [
          '• 본 동의는 서비스 핵심 품질 향상을 위한 필수 항목이나, 이용자는 언제든 문의를 통해 자신의 데이터 활용에 대한 추가 설명을 요청할 수 있습니다.',
          '• 회원 탈퇴 시 식별 가능한 원본 데이터는 파기되며, 이미 익명화되어 통계·학습에 반영된 데이터는 복원되지 않습니다.',
        ],
      },
      {
        heading: '4. 보안 조치',
        body: [
          '• 데이터 전송 및 저장 구간은 암호화되며, 접근 권한은 최소한의 담당자로 제한됩니다.',
        ],
      },
    ],
  },
  marketing: {
    title: '마케팅 정보 수신 동의',
    effectiveDate: EFFECTIVE_DATE_KO,
    intro:
      '서비스는 이용자에게 유익한 소식과 혜택을 전하기 위해 마케팅 정보를 발송할 수 있습니다. 본 동의는 선택 사항이며, 동의하지 않아도 서비스 이용에 제한이 없습니다.',
    sections: [
      {
        heading: '1. 수신 항목 및 방법',
        body: [
          '• 이벤트, 신규 기능, 프로모션, 안내 사항 등을 이메일 또는 문자(앱 푸시 포함)로 발송합니다.',
        ],
      },
      {
        heading: '2. 동의 철회',
        body: [
          '• 이용자는 언제든지 설정 메뉴 또는 수신 메시지 내 안내를 통해 수신을 거부할 수 있습니다.',
          '• 수신 거부 시에도 서비스 운영상 필요한 필수 안내(약관 변경 등)는 발송될 수 있습니다.',
        ],
      },
    ],
  },
  anonymity: {
    title: '익명성 보장 방침',
    effectiveDate: EFFECTIVE_DATE_KO,
    intro:
      '오브 이안은 “당신의 고민은 단말기에 암호화되어 안전하게 보관됩니다”라는 약속을 지킵니다. 본 방침은 이용자의 익명성을 보호하기 위한 원칙을 설명합니다.',
    sections: [
      {
        heading: '1. 익명 가입',
        body: [
          '• 서비스는 실명·주민등록번호 등 직접적인 신원 정보를 요구하지 않으며, 무작위 닉네임 기반으로 이용할 수 있습니다.',
        ],
      },
      {
        heading: '2. 단말기 우선 암호화',
        body: [
          '• 이용자가 입력한 고민과 감정 기록은 단말기에서 우선 암호화되어 보관됩니다.',
          '• 서버로 전송이 필요한 경우에도 식별 정보와 분리하여 처리합니다.',
        ],
      },
      {
        heading: '3. 비식별 처리',
        body: [
          '• 통계·분석·AI 학습에 사용되는 데이터는 개인을 특정할 수 없도록 익명화·가명화됩니다.',
        ],
      },
      {
        heading: '4. 접근 통제',
        body: [
          '• 이용자 데이터에 대한 접근은 최소한의 권한 원칙에 따라 통제되며, 모든 접근은 기록·관리됩니다.',
        ],
      },
    ],
  },
};

const en: Record<LegalDocId, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    effectiveDate: EFFECTIVE_DATE_EN,
    intro:
      'Orb-Ean (the “Service”) treats your personal information with the utmost care and complies with applicable privacy laws. This policy explains what information we collect and how we use, store, and dispose of it.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          '• Required: nickname (anonymous), avatar selection, login identifier, password (stored encrypted).',
          '• Collected automatically: device info, app settings (theme, font, etc.), usage records.',
          '• Conversation content: the emotional/personal text you enter. It is encrypted on your device first and used only to generate AI responses.',
        ],
      },
      {
        heading: '2. Purpose of Use',
        body: [
          '• To identify members, provide the Service, and verify identity.',
          '• To provide AI emotion analysis and personalized responses.',
          '• To improve service quality, analyze errors, and prevent abuse.',
          '• To fulfill legal obligations and handle disputes.',
        ],
      },
      {
        heading: '3. Retention and Disposal',
        body: [
          '• Conversation content is stored encrypted on your device and deleted without delay when you remove it or close your account.',
          '• Member information is destroyed upon withdrawal, except where law requires retention for a limited period.',
        ],
      },
      {
        heading: '4. Sharing and Processing',
        body: [
          '• As a rule, we do not provide your personal information to third parties.',
          '• Minimal data needed to generate AI responses may be passed to processors (cloud/model providers), with identifiers removed or pseudonymized.',
        ],
      },
      {
        heading: '5. Your Rights',
        body: [
          '• You may request access, correction, deletion, or suspension of processing at any time.',
          '• You can delete data or close your account directly in Settings.',
        ],
      },
      {
        heading: '6. Contact',
        body: [
          '• For privacy inquiries, use the report/contact feature in Settings > Support & Management.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    effectiveDate: EFFECTIVE_DATE_EN,
    intro:
      'These Terms govern the use of Orb-Ean and the rights and obligations between users and the operator. By using the Service, you agree to these Terms.',
    sections: [
      {
        heading: 'Article 1 (Purpose)',
        body: [
          'These Terms set out matters necessary for the use of the AI emotional-care and conversation service.',
        ],
      },
      {
        heading: 'Article 2 (The Service)',
        body: [
          '• The Service provides AI-based emotion analysis and conversation, emotion reports, community, and other features.',
          '• The Service is not a medical service and does not replace diagnosis or treatment. In emergencies, please contact professional crisis support.',
        ],
      },
      {
        heading: 'Article 3 (User Obligations)',
        body: [
          '• You must not enter content that infringes others’ rights or violates the law.',
          '• You are responsible for managing your account and password.',
        ],
      },
      {
        heading: 'Article 4 (Paid Services)',
        body: [
          '• Some features (premium, coins, etc.) are paid; payment and refunds follow applicable laws and app-market policies.',
        ],
      },
      {
        heading: 'Article 5 (Limitation of Liability)',
        body: [
          '• The Service does not guarantee the accuracy or suitability of AI responses and limits liability to the extent permitted by law.',
        ],
      },
      {
        heading: 'Article 6 (Changes)',
        body: [
          '• We will announce the effective date and reason for any changes in advance within the app.',
        ],
      },
    ],
  },
  aiTraining: {
    title: 'AI Training Data Usage (Anonymized)',
    effectiveDate: EFFECTIVE_DATE_EN,
    intro:
      'To build a warmer, more accurate AI, the Service may use anonymized conversation data for model training. This policy explains its scope and safeguards.',
    sections: [
      {
        heading: '1. Anonymization',
        body: [
          '• Before training, all personally identifiable information (nickname, contacts, device identifiers) is removed or pseudonymized.',
          '• Anonymized data is managed so it cannot be re-linked to an individual.',
        ],
      },
      {
        heading: '2. Purpose',
        body: [
          '• Improving emotion-analysis accuracy and response quality.',
          '• Strengthening detection of inappropriate or risky expressions.',
          '• Service-quality statistics and research.',
        ],
      },
      {
        heading: '3. Your Choices',
        body: [
          '• This consent supports core quality improvements; you may request further explanation about data use at any time.',
          '• Upon withdrawal, identifiable source data is destroyed; data already anonymized and reflected in statistics/training cannot be restored.',
        ],
      },
      {
        heading: '4. Security',
        body: [
          '• Data is encrypted in transit and at rest, with access limited to a minimal number of personnel.',
        ],
      },
    ],
  },
  marketing: {
    title: 'Marketing Communications Consent',
    effectiveDate: EFFECTIVE_DATE_EN,
    intro:
      'The Service may send marketing messages to share useful news and benefits. This consent is optional; declining does not limit your use of the Service.',
    sections: [
      {
        heading: '1. Scope and Method',
        body: [
          '• Events, new features, promotions, and announcements may be sent via email or message (including app push).',
        ],
      },
      {
        heading: '2. Withdrawing Consent',
        body: [
          '• You may opt out at any time via Settings or the guidance within each message.',
          '• Even after opting out, essential operational notices (e.g., terms changes) may still be sent.',
        ],
      },
    ],
  },
  anonymity: {
    title: 'Anonymity Guarantee Policy',
    effectiveDate: EFFECTIVE_DATE_EN,
    intro:
      'Orb-Ean keeps its promise: “Your worries are encrypted and safely stored on your device.” This policy explains the principles protecting your anonymity.',
    sections: [
      {
        heading: '1. Anonymous Sign-up',
        body: [
          '• The Service does not require real names or national IDs; you can use it with a random nickname.',
        ],
      },
      {
        heading: '2. Device-First Encryption',
        body: [
          '• Your worries and emotion records are encrypted on your device first.',
          '• When transmission is needed, data is processed separately from identifiers.',
        ],
      },
      {
        heading: '3. De-identification',
        body: [
          '• Data used for statistics, analysis, and AI training is anonymized/pseudonymized so individuals cannot be identified.',
        ],
      },
      {
        heading: '4. Access Control',
        body: [
          '• Access to user data follows the principle of least privilege and all access is logged and managed.',
        ],
      },
    ],
  },
};

const ja: Record<LegalDocId, LegalDoc> = {
  privacy: {
    title: 'プライバシーポリシー',
    effectiveDate: EFFECTIVE_DATE_JA,
    intro:
      'オブ・イアン（Orb-Ean、以下「本サービス」）は、利用者の個人情報を何より大切に考え、関連法令を遵守します。本ポリシーは、収集する情報とその利用・保管・破棄について説明します。',
    sections: [
      {
        heading: '1. 収集する個人情報',
        body: [
          '• 必須: ニックネーム（匿名）、アバター選択、ログイン識別子、パスワード（暗号化保存）。',
          '• 自動収集: 端末情報、アプリ設定（テーマ・フォント等）、利用記録。',
          '• 会話内容: 入力された感情・悩みのテキスト。端末上で優先的に暗号化され、AI応答の生成のみに使用されます。',
        ],
      },
      {
        heading: '2. 利用目的',
        body: [
          '• 会員識別、本人確認、サービス提供。',
          '• AI感情分析および個別化された応答の提供。',
          '• 品質改善、エラー分析、不正利用の防止。',
          '• 法令上の義務履行および紛争対応。',
        ],
      },
      {
        heading: '3. 保管および破棄',
        body: [
          '• 会話内容は端末上で暗号化保管され、利用者が削除または退会した時点で遅滞なく破棄されます。',
          '• 会員情報は退会時に破棄しますが、法令が保存を求める場合は当該期間のみ分離保管します。',
        ],
      },
      {
        heading: '4. 第三者提供および委託',
        body: [
          '• 原則として個人情報を外部に提供しません。',
          '• AI応答生成に必要な最小限のデータが処理委託先（クラウド／モデル提供者）に渡される場合があり、その際は識別情報を除去または仮名化します。',
        ],
      },
      {
        heading: '5. 利用者の権利',
        body: [
          '• いつでも開示・訂正・削除・処理停止を請求できます。',
          '• 設定メニューからデータ削除や退会を行えます。',
        ],
      },
      {
        heading: '6. お問い合わせ',
        body: [
          '• 個人情報に関するお問い合わせは、設定 > サポート・管理の通報／問い合わせ機能をご利用ください。',
        ],
      },
    ],
  },
  terms: {
    title: '利用規約',
    effectiveDate: EFFECTIVE_DATE_JA,
    intro:
      '本規約は、オブ・イアン（Orb-Ean）の利用条件と、利用者・運営者間の権利義務を定めます。本サービスの利用により、本規約に同意したものとみなします。',
    sections: [
      {
        heading: '第1条（目的）',
        body: ['本規約は、AI感情ケアおよび会話サービスの利用に必要な事項を定めることを目的とします。'],
      },
      {
        heading: '第2条（サービス内容）',
        body: [
          '• 本サービスはAIによる感情分析・会話、感情レポート、コミュニティ等を提供します。',
          '• 本サービスは医療行為ではなく、診断・治療に代わるものではありません。緊急時は専門機関へご相談ください。',
        ],
      },
      {
        heading: '第3条（利用者の義務）',
        body: [
          '• 他者の権利を侵害し、または法令に違反する内容を入力してはなりません。',
          '• アカウントおよびパスワードの管理責任は利用者にあります。',
        ],
      },
      {
        heading: '第4条（有料サービス）',
        body: ['• 一部機能（プレミアム、コイン等）は有料で、決済・返金は関連法令およびアプリストアの方針に従います。'],
      },
      {
        heading: '第5条（責任の制限）',
        body: ['• AI応答の正確性・適合性を保証せず、法令が認める範囲で責任を制限します。'],
      },
      {
        heading: '第6条（規約の変更）',
        body: ['• 規約変更時は、施行日および変更理由をアプリ内で事前に告知します。'],
      },
    ],
  },
  aiTraining: {
    title: 'AI学習データ活用方針（匿名化）',
    effectiveDate: EFFECTIVE_DATE_JA,
    intro:
      'より温かく正確なAIのため、本サービスは匿名化された会話データをモデル学習に活用する場合があります。本方針はその範囲と保護措置を説明します。',
    sections: [
      {
        heading: '1. 匿名化処理',
        body: [
          '• 学習前に、ニックネーム・連絡先・端末識別子など個人を特定し得る情報はすべて除去または仮名化されます。',
          '• 匿名化データは個人と再連結できないよう管理されます。',
        ],
      },
      {
        heading: '2. 活用目的',
        body: ['• 感情分析精度と応答品質の向上。', '• 不適切・危険な表現の検知強化。', '• 品質統計および研究。'],
      },
      {
        heading: '3. 利用者の選択権',
        body: [
          '• 本同意は中核的な品質向上のためのものであり、データ活用についていつでも追加説明を求められます。',
          '• 退会時に識別可能な原本データは破棄されますが、すでに匿名化され統計・学習に反映されたデータは復元されません。',
        ],
      },
      {
        heading: '4. セキュリティ',
        body: ['• 通信および保存区間は暗号化され、アクセス権限は最小限の担当者に限定されます。'],
      },
    ],
  },
  marketing: {
    title: 'マーケティング情報の受信同意',
    effectiveDate: EFFECTIVE_DATE_JA,
    intro:
      '本サービスは有益なお知らせや特典をお届けするため、マーケティング情報を送信する場合があります。本同意は任意で、同意しなくてもサービス利用に制限はありません。',
    sections: [
      {
        heading: '1. 受信項目・方法',
        body: ['• イベント、新機能、プロモーション、案内等をメールまたはメッセージ（アプリ通知を含む）で送信します。'],
      },
      {
        heading: '2. 同意の撤回',
        body: [
          '• 設定メニューまたは受信メッセージ内の案内からいつでも受信を拒否できます。',
          '• 拒否後も、運営上必要な必須案内（規約変更等）は送信される場合があります。',
        ],
      },
    ],
  },
  anonymity: {
    title: '匿名性保証方針',
    effectiveDate: EFFECTIVE_DATE_JA,
    intro:
      'オブ・イアンは「あなたの悩みは端末に暗号化され安全に保管されます」という約束を守ります。本方針は利用者の匿名性を守る原則を説明します。',
    sections: [
      {
        heading: '1. 匿名登録',
        body: ['• 実名や公的IDを要求せず、ランダムなニックネームで利用できます。'],
      },
      {
        heading: '2. 端末優先の暗号化',
        body: [
          '• 入力された悩みや感情記録は、まず端末上で暗号化して保管されます。',
          '• サーバー送信が必要な場合も、識別情報と分離して処理します。',
        ],
      },
      {
        heading: '3. 非識別処理',
        body: ['• 統計・分析・AI学習に使うデータは、個人を特定できないよう匿名化・仮名化されます。'],
      },
      {
        heading: '4. アクセス制御',
        body: ['• 利用者データへのアクセスは最小権限の原則に従い、すべて記録・管理されます。'],
      },
    ],
  },
};

const LEGAL_DOCS: Record<string, Record<LegalDocId, LegalDoc>> = { ko, en, ja };

export function getLegalDoc(docId: LegalDocId, lang: string): LegalDoc {
  const set = LEGAL_DOCS[lang] || LEGAL_DOCS.en;
  return set[docId];
}
