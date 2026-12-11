export type UiLanguage = "en" | "te" | "hi";

export const UI_LANGUAGES: Array<{ code: UiLanguage; nativeLabel: string }> = [
  { code: "en", nativeLabel: "English" },
  { code: "te", nativeLabel: "తెలుగు" },
  { code: "hi", nativeLabel: "हिन्दी" },
];

const EN = {
  // Brand & Shell
  "brand.tagline": "Discover Opportunities. Empower Rural India.",
  "brand.subtitle": "AI-Powered Rural Livelihood Access & Opportunity Network",
  "footer.meta": "Rural Livelihood Access Network • Discover Opportunities. Empower Rural India.",
  "nav.overview": "Overview",
  "nav.discover": "Discover",
  "nav.opportunities": "Opportunities",
  "nav.architecture": "Architecture",
  "nav.dashboard": "Dashboard",
  "nav.myListings": "My Listings",
  "nav.profile": "Profile",
  "nav.providerDesk": "Provider Desk",
  "nav.logout": "Logout",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",
  "nav.languageSelector": "Language selection",
  "nav.skipToContent": "Skip to main content",

  // Health & Common Actions
  "common.retry": "Retry",
  "common.refresh": "Refresh",
  "common.loading": "Loading...",
  "common.backToDiscovery": "Back to Discovery",
  "health.checking": "Checking API",
  "health.connected": "API Connected",
  "health.offline": "API Offline",
  "health.title": "System Health Status",
  "health.subtitle": "Live frontend-to-backend connectivity check",
  "health.connecting": "Connecting to backend API...",
  "health.unavailable": "Backend Connection Unavailable",
  "health.apiStatus": "API Status",
  "health.database": "Database",
  "health.version": "Version",
  "health.environment": "Environment",
  "health.ariaChecking": "Checking API status",
  "health.ariaConnected": "API Connected. Activate to refresh.",
  "health.ariaOffline": "API Offline. Activate to retry.",

  // Categories
  "cat.agriculture_farm_products": "Agriculture and Farm Products",
  "cat.dairy_allied_livelihoods": "Dairy and Allied Livelihoods",
  "cat.traditional_food": "Traditional Food",
  "cat.arts_handicrafts": "Arts and Handicrafts",
  "cat.rural_experiences_tourism": "Rural Experiences and Tourism",
  "cat.local_services": "Local Services",
  "cat.training_skill_opportunities": "Training and Skill Opportunities",

  // Home Page
  "home.badge": "JANAPADA (जनपद) • Rural Opportunity Network",
  "home.heroTitleStart": "Discover Opportunities.",
  "home.heroTitleAccent": "Empower Rural India.",
  "home.heroDesc":
    "An AI-powered rural livelihood access and opportunity network connecting rural seekers with verified agricultural, dairy, craft, training, and micro-enterprise opportunities grounded in real local constraints.",
  "home.ctaFind": "Find Rural Opportunities",
  "home.ctaProviderDesk": "Rural Provider Access Desk",
  "home.pillarsEyebrow": "Platform Capabilities",
  "home.pillarsHeading": "Built for Rural Realities, Not Generic Job Boards",
  "home.pillar1Title": "AI-Assisted Listing Creation",
  "home.pillar1Desc":
    "Helps local FPOs, SHGs, MSMEs, and rural enterprises convert unstructured descriptions into verified, structured livelihood opportunities.",
  "home.pillar2Title": "Constraint-Aware Matching",
  "home.pillar2Desc":
    "Respects real rural constraints including travel distance, local language fluency, seasonal availability, and required tools or assets.",
  "home.pillar3Title": "Community-Aware Ranking",
  "home.pillar3Desc":
    "Prioritizes locally endorsed, community-verified opportunities and transparent, auditable recommendation explanations.",
  "home.pillar4Title": "Rural-First Accessibility",
  "home.pillar4Desc":
    "Designed for multilingual clarity, low-bandwidth resilience, and clean navigation across mobile devices and community kiosks.",

  // Opportunities Page
  "opp.badge": "Rural Livelihood Sectors",
  "opp.heading": "Livelihood Opportunity Categories",
  "opp.subtitle":
    "Verified providers publish opportunities across these seven rural livelihood categories.",
  "opp.unavailableTitle": "Verified listings are temporarily unavailable",
  "opp.verifiedSection": "Verified Listings",
  "opp.viewDetailsEnquire": "View Details & Enquire",

  // Discover Page
  "discover.badge": "AI-Powered Rural Opportunity Discovery",
  "discover.fairnessLink": "View Fairness Analytics & Benchmark →",
  "discover.heading": "Find Rural Opportunities",
  "discover.subtitle":
    "Describe what you need in everyday language or choose structured filters. JANAPADA checks real eligibility rules first, explains every match, and helps surface less-visible local rural providers.",
  "discover.tryExample": "Try an example:",
  "discover.queryLabel": "What are you looking for?",
  "discover.queryPlaceholder":
    "e.g., I want to buy organic turmeric powder from a local producer near Guntur within ₹500.",
  "discover.understandQuery": "Understand Query",
  "discover.extracting": "Extracting...",
  "discover.privacyNotice":
    "Search criteria and applied filters may be stored to provide recommendations and evaluate provider exposure. Please do not enter passwords, sensitive personal information, or unrelated private details.",
  "discover.unrecognized":
    "We could not confidently understand this query — please review or edit the filters below.",
  "discover.extractedHeading": "Extracted requirements (editable below before finding matches):",
  "discover.category": "Category",
  "discover.allCategories": "All categories",
  "discover.location": "Preferred Location",
  "discover.locationPlaceholder": "e.g., Guntur, Vijayawada, Tanuku",
  "discover.budget": "Maximum Budget (INR)",
  "discover.budgetPlaceholder": "e.g., 500",
  "discover.quantity": "Quantity (optional)",
  "discover.quantityPlaceholder": "e.g., 5 kg, for my family",
  "discover.availability": "Availability Preference",
  "discover.anyAvailability": "Any availability",
  "discover.availImmediate": "Immediate delivery / available today",
  "discover.availYearRound": "Year-round",
  "discover.availWeekend": "Weekend",
  "discover.availSeasonal": "Seasonal (Kharif / Rabi / Winter / Summer)",
  "discover.keywords": "Product / Service Keywords",
  "discover.preferences": "Additional Preferences",
  "discover.findMatches": "Find Matches",
  "discover.searching": "Finding Matches...",
  "discover.emptyQueryError":
    "Please describe what you are looking for or select at least one filter before searching.",
  "discover.resultsHeading": "Recommended Matches",
  "discover.eligiblePrefix": "Evaluated verified opportunities • Eligible matches:",
  "discover.noMatchTitle": "No verified opportunities match all your current requirements",
  "discover.suggestedNext": "Suggested Next Steps",
  "discover.matchLabel": "Match",
  "discover.priceLabel": "Price:",
  "discover.priceMissing": "Not listed — confirm via enquiry",
  "discover.availMissing": "Availability not specified",
  "discover.locationMissing": "Location not specified",
  "discover.whyMatch": "Why this match?",
  "discover.viewDetails": "View Details",
  "discover.sendEnquiry": "Send Enquiry",

  // Opportunity Detail, Consent & Withdrawal
  "detail.loading": "Loading opportunity details...",
  "detail.unavailableTitle": "Opportunity Unavailable",
  "detail.backToDiscover": "Back to Find Rural Opportunities",
  "detail.backToResults": "Back to Discovery Results",
  "detail.verifiedBadge": "Verified Listing",
  "detail.providerPrefix": "Provider:",
  "detail.priceRate": "Price / Rate",
  "detail.priceUnset": "Not specified by provider",
  "detail.locationArea": "Location & Service Area",
  "detail.availability": "Availability",
  "detail.offeringsCapacity": "Products, Services & Capacity",
  "detail.offeringsLabel": "Offerings:",
  "detail.capacityLabel": "Capacity / Quantity:",
  "detail.conditionsLabel": "Conditions:",
  "detail.contactPrivacy": "Contact & Privacy Notice",
  "detail.preferredChannel": "Preferred Channel:",
  "detail.privateContactNote":
    "Provider keeps phone & email private. Send an enquiry below.",
  "detail.infoLimitations": "Information Limitations (Confirm with Provider)",
  "detail.enquiryHeading": "Send Enquiry to Provider",
  "detail.enquiryDisclaimer":
    "Important: Sending an enquiry shares your interest with the provider so they can respond. It is not a confirmed purchase, booking, reservation, or payment.",
  "detail.yourName": "Your Name *",
  "detail.yourContact": "Your Phone Number or Email *",
  "detail.yourMessage": "Your Message / Quantity / Preferred Dates *",
  "detail.enquiryConsentSummary":
    "Your name, contact details, and message will be shared with this provider so they can respond to your enquiry. Submitting an enquiry is not a confirmed purchase, booking, or payment.",
  "detail.enquiryConsentLabel":
    "I consent to sharing my name, contact details, and message with this provider to receive a response to my enquiry",
  "detail.enquiryConsentRequired":
    "Please check the consent box to share your enquiry details with this provider.",
  "detail.sendEnquiryBtn": "Send Enquiry",
  "detail.sendingEnquiry": "Sending Enquiry...",
  "detail.enquirySuccessTitle": "Enquiry Submitted Successfully",
  "detail.enquiryDelivered": "Your enquiry has been delivered to",
  "detail.currentEnquiryStatus": "Current Enquiry Status:",
  "detail.pendingNote": "(pending provider response — not a confirmed booking or purchase).",
  "detail.privateWithdrawCode": "Private Withdrawal Code:",
  "detail.saveCodeHint":
    "Save your Reference ID and Private Withdrawal Code if you want to withdraw this enquiry or retract consent later.",
  "detail.withdrawBtn": "Withdraw Enquiry & Retract Consent",
  "detail.confirmWithdrawTitle": "Confirm Enquiry Withdrawal",
  "detail.confirmWithdrawDesc":
    "Withdrawing this enquiry retracts your consent to share your contact details and message with this provider, and hides the enquiry from active provider enquiries. The action and timestamp are recorded for audit transparency (the record is not silently erased). An enquiry withdrawal does not cancel a confirmed purchase, booking, or payment.",
  "detail.confirmWithdrawBtn": "Confirm Withdrawal",
  "detail.withdrawingBtn": "Withdrawing...",
  "detail.keepActiveBtn": "Keep Enquiry Active",
  "detail.withdrawnTitle": "Enquiry Withdrawn & Consent Retracted",
  "detail.alreadySubmittedHint": "Already submitted an enquiry?",
  "detail.withdrawExistingLink":
    "Withdraw an existing enquiry using your Reference ID & Withdrawal Code",

  // Standalone Withdraw Page
  "withdraw.badge": "Customer Consent & Enquiry Control",
  "withdraw.heading": "Withdraw an Enquiry & Retract Consent",
  "withdraw.subtitle":
    "Enter the Enquiry Reference ID and Private Withdrawal Code you received when submitting your enquiry. No personal information (name, phone, or email) is collected on this page.",
  "withdraw.meaningTitle": "What enquiry withdrawal means",
  "withdraw.meaning1":
    "It retracts your consent for sharing your enquiry with the provider and removes the enquiry from the provider's active enquiries list.",
  "withdraw.meaning2":
    "It does not silently erase the record: the withdrawn status and withdrawal timestamp are preserved for audit transparency.",
  "withdraw.meaning3":
    "It does not cancel a confirmed purchase, booking, or payment (submitting an enquiry was never a confirmed booking).",
  "withdraw.refIdLabel": "Enquiry Reference ID *",
  "withdraw.tokenLabel": "Private Withdrawal Code *",
  "withdraw.confirmCheckLabel":
    "I confirm that I want to withdraw this enquiry, retract consent for active provider display, and record this action and timestamp.",
  "withdraw.submitBtn": "Confirm Enquiry Withdrawal",

  // Auth, Session & Protected Route
  "auth.checkingSession": "Checking your JANAPADA session...",
  "auth.verifyFailedTitle": "Could Not Verify Session",
  "auth.verifyFailedNote":
    "Your session has been kept locally so you do not lose access during temporary network or server issues.",
  "auth.retryConnection": "Retry Connection",
  "auth.goToSignIn": "Go to Sign In",
  "auth.sessionExpiredNotice":
    "Your session expired or was signed out. Please sign in again to continue.",
  "auth.deskBadge": "Rural Provider Access Desk",
  "auth.loginHeading": "Sign in to Your Provider Desk",
  "auth.registerHeading": "Register as a Rural Provider",
  "auth.subtitle":
    "For rural producers, FPOs, SHGs, artisans, dairy enterprises, homestay owners, and local service providers.",
  "auth.tabSignIn": "Sign In",
  "auth.tabRegister": "Register",
  "auth.identifierLabel": "Phone Number or Email *",
  "auth.passwordLabel": "Password *",
  "auth.signingIn": "Signing in...",
  "auth.fullNameLabel": "Your Full Name *",
  "auth.phoneLabel": "Phone Number",
  "auth.emailLabel": "Email (optional)",
  "auth.preferredLanguageLabel": "Preferred Language",
  "auth.orgNameLabel": "Organization / Group Name (optional)",
  "auth.providerTypeLabel": "Provider Type",
  "auth.regConsentTitle": "Data Collection & Privacy Notice",
  "auth.regConsentSummary":
    "JANAPADA collects your name, phone number or email, preferred language, and optional organization details solely to authenticate your account and manage your rural livelihood profile and opportunity listings. Private contact details are kept hidden unless you choose to make them public.",
  "auth.regConsentCheckbox":
    "I consent to JANAPADA collecting and storing my account and provider details as described above to operate the Provider Access Desk",
  "auth.regConsentError":
    "Please review and accept the data collection consent notice before registering.",
  "auth.createAccountBtn": "Create Provider Account",
  "auth.creatingAccountBtn": "Creating Account...",

  // Provider Dashboard & Profile
  "dash.loading": "Loading your Provider Access Desk...",
  "dash.retryLoad": "Retry Dashboard Load",
  "dash.eyebrow": "Provider Access Desk",
  "dash.signedInAs": "Signed in as",
  "dash.editProfile": "Edit Profile",
  "dash.completeProfile": "Complete Profile",
  "dash.createListing": "Create Listing",
  "dash.completePromptTitle": "Complete your rural provider profile first",
  "dash.completePromptDesc":
    "Add your village, district, state, enterprise category, and contact privacy preferences before creating opportunity listings.",
  "dash.setupProfileBtn": "Set Up Profile",
  "dash.kpiTotal": "Total Listings",
  "dash.kpiDrafts": "Drafts",
  "dash.kpiReview": "Submitted / Review",
  "dash.kpiVerified": "Verified",
  "dash.kpiRejected": "Rejected",
  "dash.kpiNewEnquiries": "New Enquiries",
  "dash.perfHeading": "Listing Performance",
  "dash.perfSub": "Genuine recorded views and enquiries on verified listings",
  "dash.manageAllListings": "Manage all listings →",
  "dash.noPerfYet":
    "No listing views or enquiries have been recorded yet. Performance metrics appear here once verified listings receive genuine visits or enquiries.",
  "dash.recentEnquiries": "Recent Enquiries",
  "dash.noEnquiries": "No enquiries received yet.",
  "dash.markAsRead": "Mark as read",
  "dash.aiCardBadge": "AI-Assisted Listing Helper",
  "dash.aiCardTitle": "Describe your offering in simple words",
  "dash.aiCardDesc":
    "Write naturally in simple language. JANAPADA will extract structured fields, ask only for missing details, and require your approval before submission.",
  "dash.aiCardBtn": "Try AI-Assisted Draft",
  "profile.heading": "Rural Provider Profile",
  "profile.subtitle":
    "Manage your organization, village/district location, preferred communication language, and contact privacy settings.",
  "profile.saveBtn": "Save Provider Profile",
  "profile.savingBtn": "Saving...",

  // Listings & Create/Edit Listing
  "listings.eyebrow": "Listing Management",
  "listings.heading": "Your Opportunity Listings",
  "listings.newBtn": "New Listing",
  "listings.includeArchived": "Include archived",
  "listings.loading": "Loading listings...",
  "listings.createTitle": "Create Livelihood Opportunity Listing",
  "listings.editTitle": "Edit Livelihood Opportunity Listing",
  "listings.modeStructured": "Structured Listing Form",
  "listings.modeAi": "AI-Assisted Draft",
  "listings.aiStep1Title": "Step 1: Describe Your Offering in Simple Language",
  "listings.aiStep1Desc":
    "Mention what you offer, price or expected income, quantity, location, season, and languages if you know them. Anything you leave out will never be invented.",
  "listings.aiDescriptionLabel": "Your Description *",
  "listings.aiInputLang": "Input Language",
  "listings.aiExtractBtn": "Extract Structured Fields",
  "listings.aiExtractingBtn": "Extracting...",
  "listings.aiStep2Title": "Step 2: Missing Information Needs Your Clarification",
  "listings.aiStep3Title": "Step 3: Review Extracted Draft Before Opening Form",
  "listings.aiOriginalWording": "Your Original Wording",
  "listings.aiGeneratedDesc": "Generated Description",
  "listings.aiExtractedLangs": "Extracted Languages",
  "listings.aiNotStated": "Not stated in description",
  "listings.aiContinueBtn": "Continue to Full Form & Approve",
  "form.sec1": "1. Core Listing Details",
  "form.titleLabel": "Listing Title *",
  "form.categoryLabel": "Opportunity Category *",
  "form.descLabel": "Detailed Description *",
  "form.sec2": "2. Price, Capacity & Seasonal Availability",
  "form.sec3": "3. Location & Service Area",
  "form.sec4": "4. Requirements, Languages & Conditions",
  "form.langReqLabel": "Language Requirements (comma-separated)",
  "form.sec5": "5. Contact Preferences & Supporting Photographs",
  "form.aiApprovalTitle": "Explicit Provider Approval Required (AI-Assisted Draft)",
  "form.aiApprovalCheck":
    "I have reviewed and approve this AI-assisted listing for accuracy.",
  "form.saveDraftBtn": "Save as Draft",
  "form.saveSubmitBtn": "Save & Submit for Review",
  "form.saveChangesBtn": "Save Changes",

  // Home Milestone & Opportunities Sector Summaries
  "home.pillarsSubtitle":
    "Every layer of JANAPADA is architected for constraint fidelity, local trust, and measurable AI evaluation.",
  "home.milestoneBadge": "Foundation Milestone",
  "home.milestoneHeading": "Ready for Feature Modules",
  "home.milestoneDesc":
    "The technical foundation is verified end-to-end so upcoming sprints can focus cleanly on provider workflows, seeker onboarding, and real AI model integrations.",
  "home.milestone1": "React + Vite + TypeScript + Tailwind CSS responsive shell",
  "home.milestone2": "FastAPI REST backend with Pydantic validation & structured error handling",
  "home.milestone3": "SQLite local database & PostgreSQL-compatible SQLAlchemy/Alembic migrations",
  "home.milestone4": "Decoupled Python AI contracts, deterministic constraint checks & evaluation metrics",
  "catSummary.agriculture_farm_products":
    "Crop produce, organic grains, nurseries, honey, and FPO aggregation.",
  "catSummary.dairy_allied_livelihoods":
    "Raw A2 milk, bilona ghee, fodder, dairy collection, and livestock support.",
  "catSummary.traditional_food":
    "Pickles, papad, jaggery, millet flours, and SHG traditional snacks.",
  "catSummary.arts_handicrafts":
    "Handloom weaving, bamboo craft, pottery, terracotta, and embroidery.",
  "catSummary.rural_experiences_tourism":
    "Village homestays, farm stays, guided heritage walks, and eco-tourism.",
  "catSummary.local_services":
    "Solar repair, tailoring, electrical maintenance, and village logistics.",
  "catSummary.training_skill_opportunities":
    "Block-level vocational cohorts, apprenticeships, and field workshops.",

  // AboutPage
  "about.eyebrow": "System Architecture",
  "about.heading": "JANAPADA Foundation Stack",
  "about.subtitle":
    "Clean separation between presentation, HTTP API, portable persistence, and offline-evaluatable AI intelligence.",
  "about.layer1Title": "Frontend Shell",
  "about.layer1Tech": "React, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons",
  "about.layer1Desc":
    "Responsive mobile-first UI shell with typed API client, ErrorBoundary, and live backend health telemetry.",
  "about.layer2Title": "Backend REST API",
  "about.layer2Tech": "Python 3.12, FastAPI, Pydantic v2, Structured Exception Handling",
  "about.layer2Desc":
    "Environment-driven configuration, CORS policy, OpenAPI schema generation, and versioned /api/v1 routes.",
  "about.layer3Title": "Database & Migrations",
  "about.layer3Tech": "SQLAlchemy 2.0, Alembic, SQLite (Local), PostgreSQL (Production)",
  "about.layer3Desc":
    "Portable relational schema covering locations, users, providers, seekers, opportunities, and recommendation logs.",
  "about.layer4Title": "Decoupled AI Package",
  "about.layer4Tech": "Pure Python Contracts, Interfaces, Deterministic Matching & Evaluation",
  "about.layer4Desc":
    "Isolated ai/ module for listing assistance, structured extraction, constraint matching, community ranking, explanations, and offline metrics.",

  // DiscoveryAnalyticsPage
  "analytics.eyebrow": "Fairness & Evaluation",
  "analytics.heading": "Provider Discovery Fairness & Matching Benchmark",
  "analytics.subtitle":
    "Live database impression telemetry alongside our reproducible Baseline vs Proposed evaluation benchmark.",
  "analytics.loading": "Loading fairness analytics and evaluation metrics...",
  "analytics.unableToLoad": "Unable to load discovery analytics.",
  "analytics.liveHeading": "Live Discovery & Exposure Analytics",
  "analytics.liveBadge": "Live Database Telemetry",
  "analytics.kpiProviders": "Eligible Providers",
  "analytics.kpiListings": "Eligible Listings",
  "analytics.kpiSurfaced": "Providers Surfaced",
  "analytics.kpiImpressions": "Total Impressions",
  "analytics.kpiCoverage": "Category Coverage",
  "analytics.kpiHhi": "Exposure HHI",
  "analytics.distHeading": "Impression Distribution by Provider",
  "analytics.colProvider": "Provider",
  "analytics.colImpressions": "Impressions",
  "analytics.colShare": "Share",
  "analytics.benchHeading": "Reproducible Evaluation: Baseline vs Proposed",
  "analytics.benchBadge": "Synthetic Benchmark Dataset",
  "analytics.colMetric": "Metric",
  "analytics.metricConstraint": "Constraint Satisfaction Rate",
  "analytics.metricDiversity": "Provider Exposure Diversity",
  "analytics.metricCoverage": "Category Coverage",
  "analytics.metricHhi": "Exposure Concentration HHI (lower is fairer)",
  "analytics.interpretHeading": "How to Interpret These Results",
  "analytics.interpret1Title": "Live database analytics vs. synthetic benchmark:",
  "analytics.interpret1Body":
    "The top section (Live Discovery & Exposure Analytics) measures actual customer searches and impressions recorded in the database. The comparison table above measures a separate, reproducible synthetic benchmark dataset (8 synthetic listings across 5 test queries) and is not evidence of real-world livelihood impact.",
  "analytics.interpret2Title": "Relevance and constraint gains:",
  "analytics.interpret2Body":
    "On this synthetic benchmark, the proposed method improves Precision@{k} ({pPrec} vs. {bPrec}), Constraint Satisfaction Rate ({pCsr} vs. {bCsr}), and Mean Relevance (NDCG@{k}) ({pNdcg} vs. {bNdcg}).",
  "analytics.interpret3Title":
    "Provider exposure diversity and eligibility ({bUniq}/{bTotal} vs. {pUniq}/{pTotal}):",
  "analytics.interpret3Body":
    "The baseline surfaced {bUniq}/{bTotal} catalog providers only because it surfaced an over-budget / ineligible provider. The proposed method enforces Stage A eligibility filters first and surfaced all {pUniq} eligible providers ({pUniq}/{pTotal} of the full catalog) without recommending ineligible listings.",
  "analytics.interpret4Title": "Exposure concentration HHI ({pHhi} vs. {bHhi}):",
  "analytics.interpret4Body":
    "Lower HHI indicates less concentrated (more evenly distributed) exposure across providers. Here, the proposed HHI ({pHhi}) is higher than the baseline HHI ({bHhi}) and is not an improvement—because baseline distributed impressions across {bUniq} providers (including an ineligible one) while proposed distributed impressions across the {pUniq} eligible providers. This benchmark does not establish superiority on every fairness metric.",
  "analytics.interpret5Title": "Single-provider live HHI:",
  "analytics.interpret5Body":
    "In the live database section above, if only one eligible provider has recorded impressions (currently {eligProv} eligible provider(s) and {surfProv} surfaced), HHI = 1 reflects single-provider exposure rather than a meaningful multi-provider fairness evaluation.",

  // PreviewListingPage
  "preview.loading": "Loading listing preview...",
  "preview.backToListings": "Back to Listings",
  "preview.editListing": "Edit Listing",
  "preview.submitReview": "Submit for Review",
  "preview.archive": "Archive",
  "preview.unarchive": "Unarchive",
  "preview.archivedBadge": "ARCHIVED",
  "preview.aiPendingTitle": "AI-Assisted Draft Pending Your Explicit Approval",
  "preview.aiPendingDesc":
    "Review all details below and click Approve before submitting this listing for verification.",
  "preview.approveAiBtn": "Approve AI Draft",
  "preview.feedbackTitle": "Verification Feedback",
  "preview.offeredBy": "Offered by",
  "preview.priceLabel": "Price / Expected Income",
  "preview.capacityLabel": "Quantity / Capacity",
  "preview.seasonalLabel": "Seasonal Availability",
  "preview.notSpecified": "Not specified",
  "preview.offeringsSkillsTitle": "Offerings & Skills",
  "preview.productsServices": "Products / Services:",
  "preview.requiredSkills": "Required Skills:",
  "preview.toolsEquipment": "Tools / Equipment:",
  "preview.qualLangCondTitle": "Qualifications, Languages & Conditions",
  "preview.qualifications": "Qualifications:",
  "preview.noneSpecified": "None specified",
  "preview.languages": "Languages:",
  "preview.conditions": "Conditions:",
  "preview.photosTitle": "Supporting Photographs",

  // ListingForm, Profile, ProviderListings & CreateListing secondary fields
  "form.sec1Hint":
    "Describe what you offer clearly so rural seekers or buyers understand right away.",
  "form.titlePlaceholder": "e.g., Fresh A2 Cow Milk & Ghee Supply — Sehore SHG",
  "form.offeringsLabel": "Products or Services Offered (comma-separated)",
  "form.offeringsPlaceholder": "e.g., Raw milk, Bilona ghee, Paneer",
  "form.descPlaceholder":
    "Explain what is offered, who can apply or buy, daily routine, and local context...",
  "form.minPriceLabel": "Min Price / Income (INR)",
  "form.maxPriceLabel": "Max Price / Income (INR)",
  "form.unitLabel": "Unit (if applicable)",
  "form.unitPlaceholder": "e.g., INR/month, INR/kg, INR/night",
  "form.capacityLabel": "Available Quantity or Capacity",
  "form.capacityPlaceholder": "e.g., 40 litres/day or 3 openings",
  "form.seasonalLabel": "Seasonal Availability",
  "form.seasonalPlaceholder": "e.g., Year-round, or October to March (Rabi season)",
  "form.serviceAreaLabel": "Service Area / Delivery Radius",
  "form.serviceAreaPlaceholder": "e.g., Ichhawar block & nearby 15 km villages",
  "form.stateLabel": "State",
  "form.districtLabel": "District",
  "form.blockLabel": "Block / Tehsil",
  "form.villageLabel": "Village / Panchayat",
  "form.pincodeLabel": "PIN Code",
  "form.skillsLabel": "Required Skills (comma-separated)",
  "form.skillsPlaceholder": "e.g., Milking, Record keeping, Hygiene",
  "form.toolsLabel": "Required Tools, Equipment or Assets (comma-separated)",
  "form.toolsPlaceholder": "e.g., Bicycle, Smartphone",
  "form.minQualLabel": "Minimum Qualifications (if applicable)",
  "form.minQualPlaceholder": "e.g., No formal education required, basic reading",
  "form.langReqPlaceholder": "e.g., Telugu, English",
  "form.quickAddLang": "Quick add:",
  "form.conditionsLabel": "Working or Delivery Conditions",
  "form.conditionsPlaceholder":
    "e.g., Morning shift 6 AM–10 AM, local pickup or village delivery",
  "form.contactMethodLabel": "Enquiry & Contact Preference",
  "form.contactPlatform": "JANAPADA Platform Enquiry (Private)",
  "form.contactPhone": "Phone Call",
  "form.contactWhatsapp": "WhatsApp Message",
  "form.contactInPerson": "In-Person at Village / Center",
  "form.contactNotesLabel": "Best Time / Contact Notes",
  "form.contactNotesPlaceholder": "e.g., Call between 9 AM and 6 PM",
  "form.photosLabel": "Supporting Photographs (JPEG, PNG, WebP up to 2 MB)",
  "form.uploadPhotoBtn": "Add / Upload Photos",
  "form.uploadingPhoto": "Uploading...",
  "form.photosAttached": "photo(s) attached",
  "form.photoDropHint":
    "Choose or drag and drop JPEG, PNG, or WebP photos (max 2 MB per photo).",
  "form.photoErrType":
    "Unsupported image format. Please choose a JPEG, PNG, or WebP image.",
  "form.photoErrSize":
    "Each image must be non-empty and no larger than 2 MB.",
  "form.removePhotoBtn": "Remove photo",
  "form.photoReadySave": "Ready to upload when saved",
  "form.compressingPhoto": "Optimizing photo for low bandwidth...",
  "form.photoStatusReady": "Ready",
  "form.photoStatusUploading": "Uploading...",
  "form.photoStatusUploaded": "Uploaded",
  "form.photoStatusFailed": "Upload failed",
  "form.retryPhotoBtn": "Retry upload",
  "form.photoRetryHint":
    "Your listing details were saved, but one or more photos could not upload. Retry the failed photo below without re-selecting it.",
  "form.photoUploadStepStatus": "Uploading photo {current} of {total}...",
  "form.aiApprovalDesc":
    "Confirm that you have reviewed all extracted fields and the description above, and that all prices, capacities, and requirements accurately represent your offering.",
  "form.errTitleMin": "Please enter a clear listing title (at least 3 characters).",
  "form.errDescMin": "Please write a detailed description (at least 10 characters).",
  "form.errAiApproval":
    "Please review and check the explicit approval box for AI-assisted content before submitting.",
  "profile.sectionEnterprise": "Enterprise & Livelihood Details",
  "profile.orgNameLabel": "Organization / Enterprise Name *",
  "profile.orgNamePlaceholder": "e.g., Ichhawar Mahila Dairy SHG",
  "profile.providerTypeLabel": "Provider Type *",
  "profile.entCategoryLabel": "Enterprise Category",
  "profile.entCategoryPlaceholder": "e.g., Dairy & Milk Processing, Handloom",
  "profile.preferredLangLabel": "Preferred Language *",
  "profile.serviceAreaLabel": "Service Area Description",
  "profile.serviceAreaPlaceholder": "e.g., Sehore district & surrounding 20 km",
  "profile.aboutWorkLabel": "About Your Work",
  "profile.aboutWorkPlaceholder":
    "Briefly describe your rural enterprise, members, or craft heritage...",
  "profile.sectionLocation": "Village, District & State Location",
  "profile.stateReqLabel": "State *",
  "profile.districtReqLabel": "District *",
  "profile.villageGramLabel": "Village / Gram Panchayat",
  "profile.sectionContactPrivacy": "Contact Information & Privacy Controls",
  "profile.contactPhoneLabel": "Contact Phone",
  "profile.contactEmailLabel": "Contact Email",
  "profile.preferredChannelLabel": "Preferred Contact Channel",
  "profile.channelPrivateOnly": "Platform Enquiry Only (Private)",
  "profile.channelEmail": "Email",
  "profile.showPhoneCheck": "Show my contact phone number on verified public listings",
  "profile.showEmailCheck": "Show my contact email on verified public listings",
  "profile.savedMsg": "Provider profile and privacy preferences saved.",
  "dash.colListing": "Listing",
  "dash.colViews": "Views",
  "dash.colEnquiries": "Enquiries",
  "dash.forListing": "For:",
  "dash.recentActivityTitle": "Recent Activity",
  "dash.noActivity": "No activity recorded yet.",
  "listings.filterAll": "All Active",
  "listings.filterDraft": "Drafts",
  "listings.filterSubmitted": "Submitted",
  "listings.filterUnderReview": "Under Review",
  "listings.filterVerified": "Verified",
  "listings.filterRejected": "Rejected",
  "listings.filterSuspended": "Suspended",
  "listings.emptyText": "No listings match the current filter.",
  "listings.emptyCta": "Create Your First Listing",
  "listings.aiNeedsApproval": "Needs Approval",
  "listings.aiApproved": "Approved",
  "listings.submitBtn": "Submit",
  "listings.previewBtn": "Preview",
  "create.profileMissingPrefix": "Please create your",
  "create.profileLinkText": "Provider Profile",
  "create.profileMissingSuffix": "before saving a listing.",
  "create.aiNotSpecifiedOpt": "Not specified",
  "create.aiClarifyHint":
    "The fields below were not found in your text. Answer any that apply and re-run extraction, or edit them in the review form.",
  "create.aiClarifyPlaceholder": "Enter value if applicable...",
  "create.aiApplyClarifyBtn": "Apply Clarifications & Refresh Draft",
  "create.aiNotInvented": "Not specified (not invented)",
  "create.aiProfileLangHint": "Form will start with your profile language ({lang}).",
  "create.aiNoProfileLangHint": "No profile language set — add manually if needed.",
  "discover.availPlaceholder": "e.g., Year-round, Weekend, Winter",
  "discover.keywordsPlaceholder": "e.g., organic, turmeric, homestay",
  "discover.prefsPlaceholder": "e.g., local producer, women-led, family",
  "discover.worksBothHint": "Works with natural language, structured filters, or both.",
  "discover.whyNoMatch": "Why no listings matched",
  "discover.matchesFoundSuffix": "Eligible Match(es) Found",
  "discover.noExactFound": "No Exact Eligible Matches Found",
  "discover.evaluatedPrefix": "Evaluated verified rural listings:",
  "discover.scoresLabel": "Scores — Relevance: {rel}%, Location: {loc}%, Fairness boost: {fair}%",
  "detail.enqNamePlaceholder": "e.g., Ananya Rao",
  "detail.enqContactPlaceholder": "e.g., +919876543210",
  "detail.enqMessagePlaceholder":
    "Share what quantity you need, preferred dates, or questions about availability.",
  "detail.phoneLabel": "Phone:",
  "detail.emailLabel": "Email:",
  "detail.refLabel": "Enquiry Reference:",
  "detail.statusLabel": "Status:",
  "detail.withdrawnAtLabel": "Withdrawn At:",
  "withdraw.refPlaceholder": "UUID from your enquiry confirmation",
  "withdraw.tokenPlaceholder": "Private token issued when you submitted the enquiry",
  "withdraw.errRefRequired": "Please enter your Enquiry Reference ID.",
  "withdraw.errTokenInvalid":
    "Please enter the valid Private Withdrawal Code given when you submitted your enquiry.",
  "withdraw.errConfirmRequired":
    "Please confirm that you understand what withdrawing an enquiry means.",
  "auth.regErrPhoneOrEmail": "Please enter a phone number or an email address.",
  "auth.regPasswordLabel": "Password (min 8 chars) *",
  "auth.regContactHint":
    "Enter at least one phone number or email address so we can create your account.",

  // Provider Types
  "ptype.producer": "Rural Producer / Farmer",
  "ptype.fpo": "Farmer Producer Organization (FPO)",
  "ptype.shg": "Self-Help Group (SHG)",
  "ptype.artisan": "Artisan / Craftsperson",
  "ptype.dairy_enterprise": "Dairy / Livestock Enterprise",
  "ptype.traditional_food_maker": "Traditional Food Maker",
  "ptype.homestay_owner": "Rural Homestay / Tourism Host",
  "ptype.micro_enterprise": "Rural Micro-Enterprise",
  "ptype.msme": "MSME",
  "ptype.ngo": "NGO / Social Enterprise",
  "ptype.local_enterprise": "Local Service Enterprise",
  "ptype.individual": "Individual Provider",

  // Status Labels
  "status.draft": "DRAFT",
  "status.submitted": "SUBMITTED",
  "status.under_review": "UNDER REVIEW",
  "status.verified": "VERIFIED",
  "status.rejected": "REJECTED",
  "status.suspended": "SUSPENDED",
  "status.active": "ACTIVE",
  "status.paused": "PAUSED",
  "status.closed": "CLOSED",
  "status.new": "NEW",
  "status.read": "READ",
  "status.responded": "RESPONDED",
  "status.withdrawn": "WITHDRAWN",

  // Navigation & Role Access
  "nav.enquiries": "Enquiries",
  "nav.adminVerification": "Verification Desk",
  "nav.analytics": "Analytics",
  "nav.seekerProfile": "Seeker Profile",
  "auth.roleRestrictedTitle": "Access Restricted for Your Account Role",
  "auth.roleRestrictedDesc":
    "This area is reserved for a different account role. Continue to your own workspace below.",
  "auth.goToMyWorkspace": "Go to My Workspace",
  "auth.roleProvider": "Provider / Organization",
  "auth.roleSeeker": "Livelihood Seeker",
  "auth.createSeekerAccountBtn": "Create Seeker Account",

  // Opportunities Filtering & Pagination
  "opp.searchPlaceholder": "Search verified listings or districts...",
  "opp.clearFilters": "Clear Filters",
  "opp.noVerifiedYet": "No verified opportunities are published yet.",
  "opp.noFilteredMatch": "No verified listings match the selected filter.",
  "discover.prevPage": "Previous",
  "discover.nextPage": "Next",

  // Admin Verification Desk
  "admin.badge": "Administrator Moderation & Trust",
  "admin.heading": "Opportunity Verification Queue",
  "admin.subtitle": "Review submitted rural listings before they appear in public discovery",
  "admin.loading": "Loading verification queue...",
  "admin.emptyQueue": "No listings in this review queue",
  "admin.emptyQueueDesc": "Switch status filters above or check back when providers submit drafts.",
  "admin.submittedOn": "Submitted:",
  "admin.previousFeedback": "Previous review note",
  "admin.feedbackLabel": "Reviewer Feedback (required when rejecting or suspending)",
  "admin.feedbackPlaceholder":
    "Enter verification note or specific changes needed from the provider...",
  "admin.feedbackRequiredError":
    "Please provide clear feedback before rejecting or suspending a listing.",
  "admin.decisionSaved": "Verification decision recorded.",
  "admin.verifyBtn": "Verify & Publish",
  "admin.underReviewBtn": "Mark Under Review",
  "admin.rejectBtn": "Reject",
  "admin.suspendBtn": "Suspend",

  // Provider Enquiries Desk
  "enq.heading": "Customer Enquiries",
  "enq.subtitle": "Respond to active enquiries and manage enquiry lifecycle statuses.",
  "enq.viewAll": "View All Enquiries →",
  "enq.consentRecorded": "Consent recorded",
  "enq.markResponded": "Mark Responded",
  "enq.closeBtn": "Close",

  // Seeker Profile & Constraint Matching
  "seeker.badge": "Personalized Constraint-Aware Matching",
  "seeker.heading": "Seeker Skills & Constraints Profile",
  "seeker.subtitle":
    "Save your skills, travel limit, weekly hours, and available tools to evaluate eligibility across verified listings.",
  "seeker.skillsLabel": "Your Skills (comma-separated)",
  "seeker.skillsPlaceholder": "e.g., bamboo craft, weaving, packaging, milking",
  "seeker.assetsLabel": "Tools or Assets Owned (comma-separated)",
  "seeker.assetsPlaceholder": "e.g., bicycle, sewing machine, smartphone",
  "seeker.maxTravelLabel": "Max Travel Distance (km)",
  "seeker.hoursLabel": "Available Hours / Week",
  "seeker.goalsLabel": "Livelihood Goals",
  "seeker.goalsPlaceholder": "e.g., Looking for local SHG work near Guntur",
  "seeker.preferredCategoriesLabel": "Preferred Livelihood Sectors (optional)",
  "seeker.saveBtn": "Save Seeker Profile",
  "seeker.savedMsg": "Seeker profile saved.",
  "seeker.matchBtn": "Find Constraint-Checked Matches",
  "seeker.resultsHeading": "Eligible & Evaluated Opportunities",
  "seeker.noVerifiedListings": "No verified opportunities matched your selected sectors yet.",
  "seeker.eligibleBadge": "Eligible",
  "seeker.constraintMismatchBadge": "Constraint Mismatch",

  "common.loadingPage": "Loading page...",
  "create.draftRestoredNotice": "A previously typed unsaved draft was restored locally on this device.",
  "create.discardDraftBtn": "Discard saved draft",

  "home.howEyebrow": "Simple 3-step workflow",
  "home.howHeading": "How JANAPADA connects seekers and rural producers",
  "home.howStep1Title": "Describe what you need",
  "home.howStep1Desc":
    "Enter your request in everyday English, Telugu, or Hindi — or browse verified local livelihood sectors.",
  "home.howStep2Title": "Verify & match transparently",
  "home.howStep2Desc":
    "Deterministic constraint checks evaluate budget, location, availability, and explain every match score clearly.",
  "home.howStep3Title": "Connect with consent & control",
  "home.howStep3Desc":
    "Submit enquiries directly to verified local producers with explicit consent and private one-click withdrawal.",
  "home.sectorsEyebrow": "All 7 livelihood sectors",
  "home.sectorsHeading": "Explore verified rural opportunities",
  "home.browseDirectoryBtn": "Open Public Directory",

  "opp.locationFilterPlaceholder": "Location / district...",
  "opp.budgetFilterPlaceholder": "Max budget (₹)",
  "opp.availabilityFilterPlaceholder": "Availability...",
  "opp.loadMoreBtn": "Load More",
  "opp.remainingLabel": "remaining",

  "detail.reportHeading": "Report an issue with this listing",
  "detail.reportSub":
    "Help keep JANAPADA trustworthy by flagging inaccurate information, unavailable offers, or safety concerns.",
  "detail.reportToggleBtn": "Report Listing",
  "detail.reportSuccessMsg":
    "Thank you. Your report has been recorded for administrator moderation review.",
  "detail.reportDetailsMin": "Please enter at least 10 characters explaining the issue.",
  "detail.reportFailed": "Could not submit your report right now. Please try again.",
  "detail.reportReasonLabel": "Reason for report",
  "detail.reportReasonInaccurate": "Inaccurate or misleading information",
  "detail.reportReasonUnavailable": "Unavailable or closed",
  "detail.reportReasonPricing": "Misleading pricing",
  "detail.reportReasonSafety": "Safety or quality concern",
  "detail.reportReasonSpam": "Spam or duplicate",
  "detail.reportReasonOther": "Other",
  "detail.reportNameOptional": "Your name (optional)",
  "detail.reportDetailsLabel": "Issue details",
  "detail.reportDetailsPlaceholder": "Describe what seems inaccurate or unavailable...",
  "detail.reportSubmitBtn": "Submit Report",
  "detail.reportSubmitting": "Submitting report...",

  "dash.dailySummaryHeading": "Date-based views & enquiries summary",

  "analytics.catChartHeading": "Category impressions & enquiries distribution",
  "analytics.geoChartHeading": "Geographic distribution (verified districts)",
  "analytics.noChartData": "No genuine database events recorded yet.",
  "analytics.enquiriesShort": "enquiries",
  "analytics.listingsShort": "listings",

  "admin.tabQueue": "Moderation Queue",
  "admin.tabReports": "Reported Content",
  "admin.tabAudit": "Audit History",
  "admin.noReports": "No listing reports have been submitted.",
  "admin.reportedBy": "Reported by",
  "admin.reportNotesPlaceholder": "Moderation note (optional)...",
  "admin.markReviewedBtn": "Mark Reviewed",
  "admin.dismissReportBtn": "Dismiss",
  "admin.reportActionFailed": "Could not update report status.",
  "admin.noAuditLogs": "No audit entries recorded yet.",
  "admin.auditColTime": "Time",
  "admin.auditColAction": "Action",
  "admin.auditColRole": "Actor Role",
  "admin.auditColResource": "Resource",
  "admin.archiveBtn": "Archive",
  "admin.unarchiveBtn": "Unarchive",
} as const;

export type TranslationKey = keyof typeof EN;

const TE: Partial<Record<TranslationKey, string>> = {
  "brand.tagline": "అవకాశాలను కనుగొనండి. గ్రామీణ భారతాన్ని శక్తివంతం చేయండి.",
  "brand.subtitle": "గ్రామీణ జీవనోపాధి మరియు అవకాశాల నెట్‌వర్క్",
  "footer.meta": "గ్రామీణ జీవనోపాధి నెట్‌వర్క్ • అవకాశాలను కనుగొనండి. గ్రామీణ భారతాన్ని శక్తివంతం చేయండి.",
  "nav.overview": "అవలోకనం",
  "nav.discover": "వెతకండి",
  "nav.opportunities": "అవకాశాలు",
  "nav.architecture": "నిర్మాణం",
  "nav.dashboard": "డాష్‌బోర్డ్",
  "nav.myListings": "నా జాబితాలు",
  "nav.profile": "ప్రొఫైల్",
  "nav.providerDesk": "ప్రొవైడర్ డెస్క్",
  "nav.logout": "లాగ్అవుట్",
  "nav.openMenu": "మెను తెరవండి",
  "nav.closeMenu": "మెను మూసివేయండి",
  "nav.languageSelector": "భాష ఎంపిక",
  "nav.skipToContent": "ప్రధాన కంటెంట్‌కు వెళ్ళండి",

  "common.retry": "మళ్లీ ప్రయత్నించండి",
  "common.refresh": "రిఫ్రెష్",
  "common.loading": "లోడ్ అవుతోంది...",
  "common.backToDiscovery": "వెతుకులాటకు తిరిగి వెళ్ళండి",
  "health.checking": "API తనిఖీ చేస్తోంది",
  "health.connected": "API కనెక్ట్ అయింది",
  "health.offline": "API ఆఫ్‌లైన్",
  "health.title": "సిస్టమ్ ఆరోగ్య స్థితి",
  "health.subtitle": "ఫ్రంటెండ్-నుండి-బ్యాకెండ్ కనెక్షన్ తనిఖీ",
  "health.connecting": "బ్యాకెండ్ API కి కనెక్ట్ అవుతోంది...",
  "health.unavailable": "బ్యాకెండ్ కనెక్షన్ అందుబాటులో లేదు",
  "health.apiStatus": "API స్థితి",
  "health.database": "డేటాబేస్",
  "health.version": "వెర్షన్",
  "health.environment": "పర్యావరణం",
  "health.ariaChecking": "API స్థితిని తనిఖీ చేస్తోంది",
  "health.ariaConnected": "API కనెక్ట్ అయింది. రిఫ్రెష్ చేయడానికి నొక్కండి.",
  "health.ariaOffline": "API ఆఫ్‌లైన్‌లో ఉంది. మళ్లీ ప్రయత్నించడానికి నొక్కండి.",

  "cat.agriculture_farm_products": "వ్యవసాయం మరియు వ్యవసాయ ఉత్పత్తులు",
  "cat.dairy_allied_livelihoods": "పాల ఉత్పత్తులు మరియు అనుబంధ జీవనోపాధి",
  "cat.traditional_food": "సంప్రదాయ ఆహారం",
  "cat.arts_handicrafts": "కళలు మరియు హస్తకళలు",
  "cat.rural_experiences_tourism": "గ్రామీణ అనుభవాలు మరియు పర్యాటకం",
  "cat.local_services": "స్థానిక సేవలు",
  "cat.training_skill_opportunities": "శిక్షణ మరియు నైపుణ్య అవకాశాలు",

  "home.badge": "JANAPADA (जनपद) • గ్రామీణ అవకాశాల నెట్‌వర్క్",
  "home.heroTitleStart": "అవకాశాలను కనుగొనండి.",
  "home.heroTitleAccent": "గ్రామీణ భారతాన్ని శక్తివంతం చేయండి.",
  "home.heroDesc":
    "గ్రామీణ అవసరాలకు తగినట్లుగా ధృవీకరించబడిన వ్యవసాయం, పాల ఉత్పత్తులు, హస్తకళలు, శిక్షణ మరియు స్థానిక సేవా అవకాశాలను ప్రజలతో కలిపే AI ఆధారిత నెట్‌వర్క్.",
  "home.ctaFind": "గ్రామీణ అవకాశాలను కనుగొనండి",
  "home.ctaProviderDesk": "గ్రామీణ ప్రొవైడర్ డెస్క్",
  "home.pillarsEyebrow": "ప్లాట్‌ఫారమ్ సామర్థ్యాలు",
  "home.pillarsHeading": "గ్రామీణ వాస్తవాల కోసం రూపొందించబడింది",
  "home.pillar1Title": "AI సహాయంతో జాబితా సృష్టి",
  "home.pillar1Desc":
    "స్థానిక FPOలు, SHGలు మరియు గ్రామీణ వ్యాపారులు సాధారణ మాటల్లో రాసిన వివరణను స్పష్టమైన జాబితాగా మార్చడానికి సహాయపడుతుంది.",
  "home.pillar2Title": "నియమ-ఆధారిత సరిపోలిక",
  "home.pillar2Desc":
    "దూరం, స్థానిక భాష, సీజనల్ లభ్యత మరియు అవసరమైన పరికరాలను దృష్టిలో ఉంచుకుని సరిపోల్చుతుంది.",
  "home.pillar3Title": "సమాజ-ఆధారిత ప్రాధాన్యత",
  "home.pillar3Desc":
    "తక్కువగా కనిపించే అర్హులైన స్థానిక ప్రొవైడర్లకు న్యాయమైన గుర్తింపు మరియు స్పష్టమైన కారణాలను చూపిస్తుంది.",
  "home.pillar4Title": "గ్రామీణ స్నేహపూర్వక యాక్సెస్",
  "home.pillar4Desc":
    "బహుభాషా స్పష్టత, తక్కువ ఇంటర్నెట్‌లో పని చేసే సామర్థ్యం మరియు మొబైల్ అనుకూలత కోసం రూపొందించబడింది.",

  "opp.badge": "గ్రామీణ జీవనోపాధి రంగాలు",
  "opp.heading": "జీవనోపాధి అవకాశాల వర్గాలు",
  "opp.subtitle":
    "ధృవీకరించబడిన ప్రొవైడర్లు ఈ ఏడు గ్రామీణ జీవనోపాధి వర్గాలలో అవకాశాలను ప్రచురిస్తారు.",
  "opp.unavailableTitle": "ధృవీకరించబడిన జాబితాలు తాత్కాలికంగా అందుబాటులో లేవు",
  "opp.verifiedSection": "ధృవీకరించబడిన జాబితాలు",
  "opp.viewDetailsEnquire": "వివరాలు చూడండి & విచారించండి",

  "discover.badge": "AI-ఆధారిత గ్రామీణ అవకాశాల అన్వేషణ",
  "discover.fairnessLink": "న్యాయబద్ధత విశ్లేషణ & బెంచ్‌మార్క్ చూడండి →",
  "discover.heading": "గ్రామీణ అవకాశాలను కనుగొనండి",
  "discover.subtitle":
    "మీకు ఏమి అవసరమో సాధారణ భాషలో రాయండి లేదా ఫిల్టర్లను ఎంచుకోండి. JANAPADA అర్హత నియమాలను తనిఖీ చేసి ప్రతి సరిపోలికకు కారణాన్ని వివరిస్తుంది.",
  "discover.tryExample": "ఉదాహరణ ప్రయత్నించండి:",
  "discover.queryLabel": "మీరు ఏమి వెతుకుతున్నారు?",
  "discover.queryPlaceholder":
    "ఉదా: తణుకు దగ్గర స్థానిక రైతు వద్ద రూ.500 లోపు సేంద్రియ పసుపు పొడి కావాలి.",
  "discover.understandQuery": "అవసరాన్ని అర్థం చేసుకోండి",
  "discover.extracting": "విశ్లేషిస్తోంది...",
  "discover.privacyNotice":
    "సిఫార్సులు అందించడానికి మరియు ప్రొవైడర్ అవకాశాలను అంచనా వేయడానికి మీ శోధన వివరాలు మరియు ఫిల్టర్లు నిల్వ చేయబడవచ్చు. దయచేసి పాస్‌వర్డ్‌లు లేదా సున్నితమైన వ్యక్తిగత వివరాలను నమోదు చేయవద్దు.",
  "discover.unrecognized":
    "ఈ ప్రశ్నను పూర్తిగా అర్థం చేసుకోలేకపోయాము — దయచేసి క్రింది ఫిల్టర్లను సరిచూడండి లేదా ఎంచుకోండి.",
  "discover.extractedHeading": "గుర్తించిన వివరాలు (వెతికే ముందు సరిదిద్దవచ్చు):",
  "discover.category": "వర్గం",
  "discover.allCategories": "అన్ని వర్గాలు",
  "discover.location": "ప్రాధాన్య ప్రదేశం",
  "discover.locationPlaceholder": "ఉదా: గుంటూరు, విజయవాడ, తణుకు",
  "discover.budget": "గరిష్ట బడ్జెట్ (INR)",
  "discover.budgetPlaceholder": "ఉదా: 500",
  "discover.quantity": "పరిమాణం (ఐచ్ఛికం)",
  "discover.quantityPlaceholder": "ఉదా: 5 కిలోలు",
  "discover.availability": "లభ్యత ప్రాధాన్యత",
  "discover.anyAvailability": "ఏ లభ్యత అయినా",
  "discover.availImmediate": "తక్షణ డెలివరీ / నేడు అందుబాటులో",
  "discover.availYearRound": "సంవత్సరం పొడవునా",
  "discover.availWeekend": "వారాంతం",
  "discover.availSeasonal": "సీజనల్ (ఖరీఫ్ / రబీ / శీతాకాలం / వేసవి)",
  "discover.keywords": "ఉత్పత్తి / సేవ కీలక పదాలు",
  "discover.preferences": "అదనపు ప్రాధాన్యతలు",
  "discover.findMatches": "సరిపోలికలు కనుగొనండి",
  "discover.searching": "సరిపోలికలు వెతుకుతోంది...",
  "discover.emptyQueryError":
    "వెతికే ముందు దయచేసి మీ అవసరాన్ని రాయండి లేదా కనీసం ఒక ఫిల్టర్ ఎంచుకోండి.",
  "discover.resultsHeading": "సిఫార్సు చేసిన అవకాశాలు",
  "discover.eligiblePrefix": "ధృవీకరించబడిన అవకాశాలు • అర్హమైన సరిపోలికలు:",
  "discover.noMatchTitle": "మీ ప్రస్తుత అవసరాలకు సరిపోయే ధృవీకరించబడిన అవకాశాలు లేవు",
  "discover.suggestedNext": "తదుపరి సూచనలు",
  "discover.matchLabel": "సరిపోలిక",
  "discover.priceLabel": "ధర:",
  "discover.priceMissing": "పేర్కొనలేదు — విచారణ ద్వారా నిర్ధారించండి",
  "discover.availMissing": "లభ్యత పేర్కొనలేదు",
  "discover.locationMissing": "ప్రదేశం పేర్కొనలేదు",
  "discover.whyMatch": "ఇది ఎందుకు సరిపోలింది?",
  "discover.viewDetails": "వివరాలు చూడండి",
  "discover.sendEnquiry": "విచారణ పంపండి",

  "detail.loading": "అవకాశం వివరాలు లోడ్ అవుతున్నాయి...",
  "detail.unavailableTitle": "అవకాశం అందుబాటులో లేదు",
  "detail.backToDiscover": "గ్రామీణ అవకాశాలకు తిరిగి వెళ్ళండి",
  "detail.backToResults": "ఫలితాలకు తిరిగి వెళ్ళండి",
  "detail.verifiedBadge": "ధృవీకరించబడిన జాబితా",
  "detail.providerPrefix": "ప్రొవైడర్:",
  "detail.priceRate": "ధర / రేటు",
  "detail.priceUnset": "ప్రొవైడర్ పేర్కొనలేదు",
  "detail.locationArea": "ప్రదేశం & సేవా ప్రాంతం",
  "detail.availability": "లభ్యత",
  "detail.offeringsCapacity": "ఉత్పత్తులు, సేవలు & సామర్థ్యం",
  "detail.offeringsLabel": "సేవలు/ఉత్పత్తులు:",
  "detail.capacityLabel": "పరిమాణం / సామర్థ్యం:",
  "detail.conditionsLabel": "నిబంధనలు:",
  "detail.contactPrivacy": "సంప్రదింపు & గోప్యతా నోటీసు",
  "detail.preferredChannel": "ప్రాధాన్య మార్గం:",
  "detail.privateContactNote":
    "ప్రొవైడర్ ఫోన్ మరియు ఇమెయిల్ గోప్యంగా ఉంచారు. క్రింద విచారణ పంపండి.",
  "detail.infoLimitations": "సమాచార పరిమితులు (ప్రొవైడర్‌తో నిర్ధారించండి)",
  "detail.enquiryHeading": "ప్రొవైడర్‌కు విచారణ పంపండి",
  "detail.enquiryDisclaimer":
    "ముఖ్య గమనిక: విచారణ పంపడం వల్ల మీ ఆసక్తి ప్రొవైడర్‌కు తెలుపబడుతుంది. ఇది నిర్ధారించబడిన కొనుగోలు, బుకింగ్, రిజర్వేషన్ లేదా చెల్లింపు కాదు.",
  "detail.yourName": "మీ పేరు *",
  "detail.yourContact": "మీ ఫోన్ నంబర్ లేదా ఇమెయిల్ *",
  "detail.yourMessage": "మీ సందేశం / పరిమాణం / తేదీలు *",
  "detail.enquiryConsentSummary":
    "ప్రొవైడర్ మీ విచారణకు స్పందించడానికి మీ పేరు, సంప్రదింపు వివరాలు మరియు సందేశం వారితో పంచుకోబడతాయి. విచారణ పంపడం నిర్ధారించబడిన కొనుగోలు, బుకింగ్ లేదా చెల్లింపు కాదు.",
  "detail.enquiryConsentLabel":
    "నా విచారణకు స్పందన పొందేందుకు నా పేరు, సంప్రదింపు వివరాలు మరియు సందేశాన్ని ఈ ప్రొవైడర్‌తో పంచుకోవడానికి నేను అంగీకరిస్తున్నాను",
  "detail.enquiryConsentRequired":
    "ఈ ప్రొవైడర్‌తో మీ విచారణ వివరాలను పంచుకోవడానికి దయచేసి సమ్మతి పెట్టెను టిక్ చేయండి.",
  "detail.sendEnquiryBtn": "విచారణ పంపండి",
  "detail.sendingEnquiry": "పంపుతోంది...",
  "detail.enquirySuccessTitle": "విచారణ విజయవంతంగా పంపబడింది",
  "detail.enquiryDelivered": "మీ విచారణ వీరికి చేరింది:",
  "detail.currentEnquiryStatus": "ప్రస్తుత విచారణ స్థితి:",
  "detail.pendingNote": "(ప్రొవైడర్ స్పందన కోసం వేచి ఉంది — ఇది నిర్ధారించబడిన బుకింగ్ లేదా కొనుగోలు కాదు).",
  "detail.privateWithdrawCode": "ప్రైవేట్ ఉపసంహరణ కోడ్:",
  "detail.saveCodeHint":
    "తరువాత మీ విచారణను ఉపసంహరించుకోవడానికి లేదా సమ్మతిని వెనక్కి తీసుకోవడానికి మీ రిఫరెన్స్ ID మరియు ప్రైవేట్ ఉపసంహరణ కోడ్‌ను భద్రపరుచుకోండి.",
  "detail.withdrawBtn": "విచారణను ఉపసంహరించుకోండి & సమ్మతిని వెనక్కి తీసుకోండి",
  "detail.confirmWithdrawTitle": "విచారణ ఉపసంహరణను నిర్ధారించండి",
  "detail.confirmWithdrawDesc":
    "ఈ విచారణను ఉపసంహరించుకోవడం వల్ల ప్రొవైడర్‌తో మీ సంప్రదింపు వివరాలు పంచుకోవడానికి ఇచ్చిన సమ్మతి వెనక్కి తీసుకోబడుతుంది మరియు ప్రొవైడర్ యాక్టివ్ జాబితా నుండి తొలగించబడుతుంది. ఆడిట్ పారదర్శకత కోసం ఈ చర్య మరియు సమయం నమోదు చేయబడతాయి (రికార్డు నిశ్శబ్దంగా తొలగించబడదు). విచారణ ఉపసంహరణ అనేది నిర్ధారించబడిన కొనుగోలు, బుకింగ్ లేదా చెల్లింపు రద్దు కాదు.",
  "detail.confirmWithdrawBtn": "ఉపసంహరణను నిర్ధారించండి",
  "detail.withdrawingBtn": "ఉపసంహరిస్తోంది...",
  "detail.keepActiveBtn": "విచారణను కొనసాగించండి",
  "detail.withdrawnTitle": "విచారణ ఉపసంహరించబడింది & సమ్మతి వెనక్కి తీసుకోబడింది",
  "detail.alreadySubmittedHint": "ఇప్పటికే విచారణ పంపారా?",
  "detail.withdrawExistingLink":
    "రిఫరెన్స్ ID & ఉపసంహరణ కోడ్ ఉపయోగించి పాత విచారణను ఉపసంహరించుకోండి",

  "withdraw.badge": "కస్టమర్ సమ్మతి & విచారణ నియంత్రణ",
  "withdraw.heading": "విచారణను ఉపసంహరించుకోండి & సమ్మతిని వెనక్కి తీసుకోండి",
  "withdraw.subtitle":
    "మీ విచారణ పంపినప్పుడు పొందిన రిఫరెన్స్ ID మరియు ప్రైవేట్ ఉపసంహరణ కోడ్‌ను నమోదు చేయండి. ఈ పేజీలో ఎటువంటి వ్యక్తిగత వివరాలు (పేరు, ఫోన్ లేదా ఇమెయిల్) సేకరించబడవు.",
  "withdraw.meaningTitle": "విచారణ ఉపసంహరణ అంటే ఏమిటి",
  "withdraw.meaning1":
    "ఇది ప్రొవైడర్‌తో మీ విచారణను పంచుకోవడానికి ఇచ్చిన సమ్మతిని వెనక్కి తీసుకుంటుంది మరియు యాక్టివ్ విచారణల నుండి దాన్ని తొలగిస్తుంది.",
  "withdraw.meaning2":
    "ఇది రికార్డును నిశ్శబ్దంగా తొలగించదు: ఆడిట్ పారదర్శకత కోసం ఉపసంహరణ స్థితి మరియు సమయం నిల్వ చేయబడతాయి.",
  "withdraw.meaning3":
    "ఇది నిర్ధారించబడిన కొనుగోలు, బుకింగ్ లేదా చెల్లింపును రద్దు చేయదు (విచారణ పంపడం ఎప్పుడూ నిర్ధారించబడిన బుకింగ్ కాదు).",
  "withdraw.refIdLabel": "విచారణ రిఫరెన్స్ ID *",
  "withdraw.tokenLabel": "ప్రైవేట్ ఉపసంహరణ కోడ్ *",
  "withdraw.confirmCheckLabel":
    "ఈ విచారణను ఉపసంహరించుకోవడానికి, యాక్టివ్ ప్రదర్శన నుండి సమ్మతిని వెనక్కి తీసుకోవడానికి మరియు ఈ చర్యను నమోదు చేయడానికి నేను నిర్ధారిస్తున్నాను.",
  "withdraw.submitBtn": "విచారణ ఉపసంహరణను నిర్ధారించండి",

  "auth.checkingSession": "మీ JANAPADA సెషన్ తనిఖీ చేస్తోంది...",
  "auth.verifyFailedTitle": "సెషన్‌ను నిర్ధారించలేకపోయాము",
  "auth.verifyFailedNote":
    "తాత్కాలిక నెట్‌వర్క్ లేదా సర్వర్ సమస్యల వల్ల మీ యాక్సెస్ కోల్పోకుండా మీ సెషన్ స్థానికంగా భద్రపరచబడింది.",
  "auth.retryConnection": "కనెక్షన్ మళ్లీ ప్రయత్నించండి",
  "auth.goToSignIn": "సైన్ ఇన్‌కు వెళ్ళండి",
  "auth.sessionExpiredNotice":
    "మీ సెషన్ గడువు ముగిసింది లేదా లాగ్అవుట్ చేయబడింది. కొనసాగడానికి దయచేసి మళ్లీ సైన్ ఇన్ చేయండి.",
  "auth.deskBadge": "గ్రామీణ ప్రొవైడర్ యాక్సెస్ డెస్క్",
  "auth.loginHeading": "మీ ప్రొవైడర్ డెస్క్‌లో సైన్ ఇన్ చేయండి",
  "auth.registerHeading": "గ్రామీణ ప్రొవైడర్‌గా నమోదు చేసుకోండి",
  "auth.subtitle":
    "గ్రామీణ ఉత్పత్తిదారులు, FPOలు, SHGలు, చేతివృత్తులవారు, పాల కేంద్రాలు మరియు స్థానిక సేవా ప్రొవైడర్ల కోసం.",
  "auth.tabSignIn": "సైన్ ఇన్",
  "auth.tabRegister": "నమోదు",
  "auth.identifierLabel": "ఫోన్ నంబర్ లేదా ఇమెయిల్ *",
  "auth.passwordLabel": "పాస్‌వర్డ్ *",
  "auth.signingIn": "సైన్ ఇన్ అవుతోంది...",
  "auth.fullNameLabel": "మీ పూర్తి పేరు *",
  "auth.phoneLabel": "ఫోన్ నంబర్",
  "auth.emailLabel": "ఇమెయిల్ (ఐచ్ఛికం)",
  "auth.preferredLanguageLabel": "ప్రాధాన్య భాష",
  "auth.orgNameLabel": "సంస్థ / గ్రూప్ పేరు (ఐచ్ఛికం)",
  "auth.providerTypeLabel": "ప్రొవైడర్ రకం",
  "auth.regConsentTitle": "డేటా సేకరణ & గోప్యతా నోటీసు",
  "auth.regConsentSummary":
    "మీ ఖాతాను నిర్ధారించడానికి మరియు మీ గ్రామీణ జీవనోపాధి ప్రొఫైల్ & జాబితాలను నిర్వహించడానికి మాత్రమే JANAPADA మీ పేరు, ఫోన్ నంబర్ లేదా ఇమెయిల్, ప్రాధాన్య భాష మరియు సంస్థ వివరాలను సేకరిస్తుంది. మీరు అనుమతించకపోతే మీ ప్రైవేట్ ఫోన్/ఇమెయిల్ బహిరంగంగా చూపబడవు.",
  "auth.regConsentCheckbox":
    "ప్రొవైడర్ యాక్సెస్ డెస్క్‌ను నిర్వహించడానికి పైన వివరించిన విధంగా నా ఖాతా మరియు ప్రొవైడర్ వివరాలను సేకరించి నిల్వ చేయడానికి నేను సమ్మతిస్తున్నాను",
  "auth.regConsentError":
    "నమోదు చేసుకునే ముందు దయచేసి డేటా సేకరణ సమ్మతి నోటీసును అంగీకరించండి.",
  "auth.createAccountBtn": "ప్రొవైడర్ ఖాతా సృష్టించండి",
  "auth.creatingAccountBtn": "ఖాతా సృష్టిస్తోంది...",

  "dash.loading": "మీ ప్రొవైడర్ డెస్క్ లోడ్ అవుతోంది...",
  "dash.retryLoad": "డాష్‌బోర్డ్ మళ్లీ లోడ్ చేయండి",
  "dash.eyebrow": "ప్రొవైడర్ యాక్సెస్ డెస్క్",
  "dash.signedInAs": "సైన్ ఇన్ చేసినవారు:",
  "dash.editProfile": "ప్రొఫైల్ సవరించండి",
  "dash.completeProfile": "ప్రొఫైల్ పూర్తి చేయండి",
  "dash.createListing": "కొత్త జాబితా",
  "dash.completePromptTitle": "ముందుగా మీ గ్రామీణ ప్రొవైడర్ ప్రొఫైల్ పూర్తి చేయండి",
  "dash.completePromptDesc":
    "జాబితాలు సృష్టించే ముందు మీ గ్రామం, జిల్లా, రాష్ట్రం, వర్గం మరియు సంప్రదింపు గోప్యతా ప్రాధాన్యతలను జోడించండి.",
  "dash.setupProfileBtn": "ప్రొఫైల్ సెటప్ చేయండి",
  "dash.kpiTotal": "మొత్తం జాబితాలు",
  "dash.kpiDrafts": "డ్రాఫ్ట్‌లు",
  "dash.kpiReview": "సమీక్షలో ఉన్నాయి",
  "dash.kpiVerified": "ధృవీకరించబడినవి",
  "dash.kpiRejected": "తిరస్కరించబడినవి",
  "dash.kpiNewEnquiries": "కొత్త విచారణలు",
  "dash.perfHeading": "జాబితా పనితీరు",
  "dash.perfSub": "ధృవీకరించబడిన జాబితాలపై నిజమైన వీక్షణలు మరియు విచారణలు",
  "dash.manageAllListings": "అన్ని జాబితాలు నిర్వహించండి →",
  "dash.noPerfYet":
    "ఇంకా వీక్షణలు లేదా విచారణలు నమోదు కాలేదు. ధృవీకరించబడిన జాబితాలకు సందర్శనలు వచ్చిన తర్వాత ఇక్కడ కనిపిస్తాయి.",
  "dash.recentEnquiries": "తాజా విచారణలు",
  "dash.noEnquiries": "ఇంకా విచారణలు రాలేదు.",
  "dash.markAsRead": "చదివినట్లు గుర్తించండి",
  "dash.aiCardBadge": "AI సహాయక జాబితా సహాయకుడు",
  "dash.aiCardTitle": "మీ సేవ లేదా ఉత్పత్తిని సాధారణ మాటల్లో వివరించండి",
  "dash.aiCardDesc":
    "సాధారణ భాషలో రాయండి. JANAPADA వివరాలను వేరు చేస్తుంది, లేని వివరాలను అడుగుతుంది మరియు సమర్పించే ముందు మీ ఆమోదాన్ని తీసుకుంటుంది.",
  "dash.aiCardBtn": "AI సహాయక డ్రాఫ్ట్ ప్రయత్నించండి",
  "profile.heading": "గ్రామీణ ప్రొవైడర్ ప్రొఫైల్",
  "profile.subtitle":
    "మీ సంస్థ, గ్రామం/జిల్లా ప్రదేశం, ప్రాధాన్య భాష మరియు సంప్రదింపు గోప్యతా సెట్టింగ్‌లను నిర్వహించండి.",
  "profile.saveBtn": "ప్రొవైడర్ ప్రొఫైల్ సేవ్ చేయండి",
  "profile.savingBtn": "సేవ్ అవుతోంది...",

  "listings.eyebrow": "జాబితాల నిర్వహణ",
  "listings.heading": "మీ అవకాశాల జాబితాలు",
  "listings.newBtn": "కొత్త జాబితా",
  "listings.includeArchived": "ఆర్కైవ్ చేసినవి చూపు",
  "listings.loading": "జాబితాలు లోడ్ అవుతున్నాయి...",
  "listings.createTitle": "జీవనోపాధి అవకాశ జాబితాను సృష్టించండి",
  "listings.editTitle": "జీవనోపాధి అవకాశ జాబితాను సవరించండి",
  "listings.modeStructured": "నిర్మిత జాబితా ఫారమ్",
  "listings.modeAi": "AI-సహాయక డ్రాఫ్ట్",
  "listings.aiStep1Title": "దశ 1: మీ సేవ/ఉత్పత్తిని సాధారణ భాషలో వివరించండి",
  "listings.aiStep1Desc":
    "మీరు అందించేది, ధర, పరిమాణం, ప్రదేశం, సీజన్ మరియు భాషలను పేర్కొనండి. మీరు ఇవ్వని సమాచారాన్ని మేము ఊహించి చేర్చము.",
  "listings.aiDescriptionLabel": "మీ వివరణ *",
  "listings.aiInputLang": "ఇన్‌పుట్ భాష",
  "listings.aiExtractBtn": "వివరాలను వేరు చేయండి",
  "listings.aiExtractingBtn": "వేరు చేస్తోంది...",
  "listings.aiStep2Title": "దశ 2: లేని సమాచారాన్ని స్పష్టం చేయండి",
  "listings.aiStep3Title": "దశ 3: ఫారమ్ తెరవడానికి ముందు డ్రాఫ్ట్‌ను సమీక్షించండి",
  "listings.aiOriginalWording": "మీ అసలు వివరణ",
  "listings.aiGeneratedDesc": "రూపొందించిన వివరణ",
  "listings.aiExtractedLangs": "గుర్తించిన భాషలు",
  "listings.aiNotStated": "వివరణలో పేర్కొనలేదు",
  "listings.aiContinueBtn": "పూర్తి ఫారమ్‌కు వెళ్లి ఆమోదించండి",
  "form.sec1": "1. ప్రధాన జాబితా వివరాలు",
  "form.titleLabel": "జాబితా శీర్షిక *",
  "form.categoryLabel": "అవకాశ వర్గం *",
  "form.descLabel": "వివరణాత్మక వివరణ *",
  "form.sec2": "2. ధర, సామర్థ్యం & సీజనల్ లభ్యత",
  "form.sec3": "3. ప్రదేశం & సేవా ప్రాంతం",
  "form.sec4": "4. అవసరాలు, భాషలు & నిబంధనలు",
  "form.langReqLabel": "భాషా అవసరాలు (కామాతో వేరు చేయండి)",
  "form.sec5": "5. సంప్రదింపు ప్రాధాన్యతలు & ఫోటోలు",
  "form.aiApprovalTitle": "ప్రొవైడర్ స్పష్టమైన ఆమోదం అవసరం (AI-సహాయక డ్రాఫ్ట్)",
  "form.aiApprovalCheck":
    "ఈ AI-సహాయక జాబితాలోని వివరాలను నేను సమీక్షించి ఆమోదిస్తున్నాను.",
  "form.saveDraftBtn": "డ్రాఫ్ట్‌గా సేవ్ చేయండి",
  "form.saveSubmitBtn": "సేవ్ చేసి సమీక్షకు సమర్పించండి",
  "form.saveChangesBtn": "మార్పులను సేవ్ చేయండి",

  "home.pillarsSubtitle":
    "గ్రామీణ వాస్తవికత, స్థానిక నమ్మకం మరియు స్పష్టమైన AI మూల్యాంకనం కోసం JANAPADA నిర్మించబడింది.",
  "home.milestoneBadge": "పునాది మైలురాయి",
  "home.milestoneHeading": "సంపూర్ణ సేవా మాడ్యూళ్ల కోసం సిద్ధంగా ఉంది",
  "home.milestoneDesc":
    "ప్రొవైడర్ వర్క్‌ఫ్లోలు, గ్రామీణ అన్వేషకులు మరియు విశ్వసనీయ AI సరిపోలికలను అందించడానికి సాంకేతిక పునాది పూర్తిగా పరీక్షించబడింది.",
  "home.milestone1": "React + Vite + TypeScript + Tailwind CSS ప్రతిస్పందించే ఇంటర్‌ఫేస్",
  "home.milestone2": "Pydantic ధృవీకరణ & స్పష్టమైన లోప నిర్వహణతో FastAPI బ్యాకెండ్",
  "home.milestone3": "SQLite స్థానిక డేటాబేస్ & PostgreSQL-అనుకూల Alembic మైగ్రేషన్లు",
  "home.milestone4": "వేరు చేయబడిన Python AI మాడ్యూల్, నియమ తనిఖీలు & మూల్యాంకన కొలమానాలు",
  "catSummary.agriculture_farm_products":
    "పంట ఉత్పత్తులు, సేంద్రియ ధాన్యాలు, నర్సరీలు, తేనె మరియు FPO అమ్మకాలు.",
  "catSummary.dairy_allied_livelihoods":
    "తాజా ఆవు పాలు, వెన్న/నెయ్యి, పశుగ్రాసం, పాల సేకరణ మరియు పశుపోషణ సహాయం.",
  "catSummary.traditional_food":
    "ఊరగాయలు, అప్పడాలు, బెల్లం, చిరుధాన్యాల పిండి మరియు SHG సంప్రదాయ వంటకాలు.",
  "catSummary.arts_handicrafts":
    "చేనేత, వెదురు హస్తకళ, కుమ్మరం, టెర్రాకోటా మరియు ఎంబ్రాయిడరీ.",
  "catSummary.rural_experiences_tourism":
    "గ్రామీణ హోమ్ స్టేలు, పొలం అనుభవాలు, స్థానిక మార్గదర్శక పర్యటనలు.",
  "catSummary.local_services":
    "సోలార్ మరమ్మతు, టైలరింగ్, విద్యుత్ నిర్వహణ మరియు గ్రామ రవాణా సేవలు.",
  "catSummary.training_skill_opportunities":
    "మండల స్థాయి వృత్తి శిక్షణ, అప్రెంటిస్‌షిప్‌లు మరియు క్షేత్ర వర్క్‌షాప్‌లు.",

  "about.eyebrow": "సిస్టమ్ నిర్మాణం",
  "about.heading": "JANAPADA సాంకేతిక నిర్మాణం",
  "about.subtitle":
    "యూజర్ ఇంటర్‌ఫేస్, HTTP API, పోర్టబుల్ డేటాబేస్ మరియు ఆఫ్‌లైన్-మూల్యాంకన చేయగల AI మధ్య స్పష్టమైన విభజన.",
  "about.layer1Title": "ఫ్రంటెండ్ షెల్",
  "about.layer1Tech": "React, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons",
  "about.layer1Desc":
    "మొబైల్-స్నేహపూర్వక ఇంటర్‌ఫేస్, టైప్ చేసిన API క్లయింట్, లోప నియంత్రణ మరియు లైవ్ కనెక్షన్ స్థితి.",
  "about.layer2Title": "బ్యాకెండ్ REST API",
  "about.layer2Tech": "Python 3.12, FastAPI, Pydantic v2, నిర్మాణాత్మక లోప నిర్వహణ",
  "about.layer2Desc":
    "పర్యావరణ-ఆధారిత సెట్టింగ్‌లు, CORS విధానం, OpenAPI డాక్యుమెంటేషన్ మరియు /api/v1 మార్గాలు.",
  "about.layer3Title": "డేటాబేస్ & మైగ్రేషన్లు",
  "about.layer3Tech": "SQLAlchemy 2.0, Alembic, SQLite (స్థానికం), PostgreSQL (ప్రొడక్షన్)",
  "about.layer3Desc":
    "ప్రదేశాలు, వినియోగదారులు, ప్రొవైడర్లు, అన్వేషకులు, అవకాశాలు మరియు సిఫార్సు లాగ్‌ల కోసం పోర్టబుల్ స్కీమా.",
  "about.layer4Title": "వేరు చేయబడిన AI ప్యాకేజీ",
  "about.layer4Tech": "స్వచ్ఛమైన Python కాంట్రాక్టులు, నియమ-ఆధారిత సరిపోలిక & మూల్యాంకనం",
  "about.layer4Desc":
    "జాబితా సహాయం, సమాచార వేరుచేత, అర్హత సరిపోలిక, కమ్యూనిటీ ర్యాంకింగ్ మరియు కారణాల కోసం ప్రత్యేక ai/ మాడ్యూల్.",

  "analytics.eyebrow": "న్యాయబద్ధత & మూల్యాంకనం",
  "analytics.heading": "ప్రొవైడర్ అన్వేషణ న్యాయబద్ధత & సరిపోలిక బెంచ్‌మార్క్",
  "analytics.subtitle":
    "లైవ్ డేటాబేస్ గణాంకాలతో పాటు Baseline vs Proposed మూల్యాంకన బెంచ్‌మార్క్ ఫలితాలు.",
  "analytics.loading": "న్యాయబద్ధత విశ్లేషణ మరియు మూల్యాంకన గణాంకాలు లోడ్ అవుతున్నాయి...",
  "analytics.unableToLoad": "అన్వేషణ విశ్లేషణను లోడ్ చేయలేకపోయాము.",
  "analytics.liveHeading": "లైవ్ అన్వేషణ & ప్రదర్శన విశ్లేషణ",
  "analytics.liveBadge": "లైవ్ డేటాబేస్ టెలిమెట్రీ",
  "analytics.kpiProviders": "అర్హులైన ప్రొవైడర్లు",
  "analytics.kpiListings": "అర్హమైన జాబితాలు",
  "analytics.kpiSurfaced": "కనిపించిన ప్రొవైడర్లు",
  "analytics.kpiImpressions": "మొత్తం ప్రదర్శనలు",
  "analytics.kpiCoverage": "వర్గాల కవరేజ్",
  "analytics.kpiHhi": "ప్రదర్శన కేంద్రీకరణ (HHI)",
  "analytics.distHeading": "ప్రొవైడర్ల వారీగా ప్రదర్శన పంపిణీ",
  "analytics.colProvider": "ప్రొవైడర్",
  "analytics.colImpressions": "ప్రదర్శనలు",
  "analytics.colShare": "వాటా",
  "analytics.benchHeading": "పునరుత్పాదక మూల్యాంకనం: Baseline vs Proposed",
  "analytics.benchBadge": "సింథటిక్ బెంచ్‌మార్క్ డేటాసెట్",
  "analytics.colMetric": "కొలమానం",
  "analytics.metricConstraint": "నియమ సంతృప్తి రేటు",
  "analytics.metricDiversity": "ప్రొవైడర్ ప్రదర్శన వైవిధ్యం",
  "analytics.metricCoverage": "వర్గాల కవరేజ్",
  "analytics.metricHhi": "ప్రదర్శన కేంద్రీకరణ HHI (తక్కువ విలువ ఎక్కువ సమానత్వం)",
  "analytics.interpretHeading": "ఈ ఫలితాలను ఎలా అర్థం చేసుకోవాలి",
  "analytics.interpret1Title": "లైవ్ డేటాబేస్ విశ్లేషణ vs సింథటిక్ బెంచ్‌మార్క్:",
  "analytics.interpret1Body":
    "పైభాగంలో ఉన్న 'లైవ్ అన్వేషణ & ప్రదర్శన విశ్లేషణ' డేటాబేస్‌లో నమోదైన నిజమైన శోధనలు మరియు ప్రదర్శనలను చూపిస్తుంది. ఈ పట్టిక మాత్రం ప్రత్యేకమైన సింథటిక్ పరీక్షా డేటాసెట్ (5 ప్రశ్నలకు 8 నమూనా జాబితాలు) ఆధారంగా లెక్కించబడింది; ఇది వాస్తవ జీవనోపాధి ప్రభావానికి ఆధారం కాదు.",
  "analytics.interpret2Title": "ఖచ్చితత్వం మరియు నియమ సరిపోలిక మెరుగుదల:",
  "analytics.interpret2Body":
    "ఈ సింథటిక్ బెంచ్‌మార్క్‌లో, ప్రతిపాదిత పద్ధతి Precision@{k} ({pPrec} vs. {bPrec}), నియమ సంతృప్తి రేటు ({pCsr} vs. {bCsr}), మరియు సగటు ప్రాసంగికత NDCG@{k} ({pNdcg} vs. {bNdcg}) విలువలను మెరుగుపరిచింది.",
  "analytics.interpret3Title":
    "ప్రొవైడర్ వైవిధ్యం మరియు అర్హత ({bUniq}/{bTotal} vs. {pUniq}/{pTotal}):",
  "analytics.interpret3Body":
    "బేస్‌లైన్ పద్ధతి బడ్జెట్‌కు మించిన / అనర్హమైన ప్రొవైడర్‌ను కూడా చూపడం వల్ల {bUniq}/{bTotal} ప్రొవైడర్లను చూపింది. ప్రతిపాదిత పద్ధతి ముందుగా స్టేజ్ A అర్హత నియమాలను కఠినంగా అమలు చేసి, అనర్హమైన జాబితాలను చూపకుండా అర్హులైన {pUniq}/{pTotal} ప్రొవైడర్లందరినీ చూపింది.",
  "analytics.interpret4Title": "ప్రదర్శన కేంద్రీకరణ HHI ({pHhi} vs. {bHhi}):",
  "analytics.interpret4Body":
    "తక్కువ HHI విలువ ప్రొవైడర్ల మధ్య సమానమైన ప్రదర్శనను సూచిస్తుంది. ఇక్కడ ప్రతిపాదిత HHI ({pHhi}) బేస్‌లైన్ HHI ({bHhi}) కంటే ఎక్కువగా ఉంది మరియు ఇది మెరుగుదల కాదు—ఎందుకంటే బేస్‌లైన్ అనర్హమైన ఒక ప్రొవైడర్‌తో కలిపి {bUniq} మందికి పంపిణీ చేసింది, ప్రతిపాదిత పద్ధతి అర్హులైన {pUniq} మందిలో మాత్రమే పంపిణీ చేసింది. ఈ బెంచ్‌మార్క్ అన్ని న్యాయబద్ధత కొలమానాల్లో ఆధిక్యతను నిరూపించదు.",
  "analytics.interpret5Title": "ఒకే ప్రొవైడర్ ఉన్నప్పుడు లైవ్ HHI:",
  "analytics.interpret5Body":
    "లైవ్ డేటాబేస్‌లో ప్రస్తుతం కేవలం ఒకే అర్హమైన ప్రొవైడర్‌కు ప్రదర్శనలు నమోదైతే (ప్రస్తుతం {eligProv} అర్హమైన ప్రొవైడర్లు మరియు {surfProv} కనిపించారు), HHI = 1 అనేది బహుళ-ప్రొవైడర్ న్యాయబద్ధత లోపాన్ని కాదు, కేవలం ఒక్క ప్రొవైడర్ మాత్రమే ఉండటాన్ని సూచిస్తుంది.",

  "preview.loading": "జాబితా ప్రివ్యూ లోడ్ అవుతోంది...",
  "preview.backToListings": "జాబితాలకు తిరిగి వెళ్ళండి",
  "preview.editListing": "జాబితాను సవరించండి",
  "preview.submitReview": "సమీక్షకు సమర్పించండి",
  "preview.archive": "ఆర్కైవ్ చేయండి",
  "preview.unarchive": "ఆర్కైవ్ నుండి తీయండి",
  "preview.archivedBadge": "ఆర్కైవ్ చేయబడింది",
  "preview.aiPendingTitle": "AI-సహాయక డ్రాఫ్ట్‌కు మీ స్పష్టమైన ఆమోదం అవసరం",
  "preview.aiPendingDesc":
    "దిగువ వివరాలన్నింటినీ సరిచూసి, సమీక్షకు పంపే ముందు ఆమోదించు బటన్ నొక్కండి.",
  "preview.approveAiBtn": "AI డ్రాఫ్ట్‌ను ఆమోదించండి",
  "preview.feedbackTitle": "సమీక్ష అభిప్రాయం",
  "preview.offeredBy": "అందించేవారు:",
  "preview.priceLabel": "ధర / ఆశించిన ఆదాయం",
  "preview.capacityLabel": "పరిమాణం / సామర్థ్యం",
  "preview.seasonalLabel": "సీజనల్ లభ్యత",
  "preview.notSpecified": "పేర్కొనలేదు",
  "preview.offeringsSkillsTitle": "సేవలు & నైపుణ్యాలు",
  "preview.productsServices": "ఉత్పత్తులు / సేవలు:",
  "preview.requiredSkills": "అవసరమైన నైపుణ్యాలు:",
  "preview.toolsEquipment": "పరికరాలు / వనరులు:",
  "preview.qualLangCondTitle": "అర్హతలు, భాషలు & నిబంధనలు",
  "preview.qualifications": "అర్హతలు:",
  "preview.noneSpecified": "ప్రత్యేక అర్హతలు అవసరం లేదు",
  "preview.languages": "భాషలు:",
  "preview.conditions": "నిబంధనలు:",
  "preview.photosTitle": "సహాయక ఫోటోలు",

  "form.sec1Hint":
    "గ్రామీణ వినియోగదారులు లేదా కొనుగోలుదారులు వెంటనే అర్థం చేసుకునేలా మీ సేవను స్పష్టంగా వివరించండి.",
  "form.titlePlaceholder": "ఉదా: తాజా ఆవు పాలు & నెయ్యి సరఫరా — తణుకు SHG",
  "form.offeringsLabel": "అందించే ఉత్పత్తులు లేదా సేవలు (కామాతో వేరు చేయండి)",
  "form.offeringsPlaceholder": "ఉదా: పచ్చి పాలు, నెయ్యి, పనీర్",
  "form.descPlaceholder":
    "ఏమి అందిస్తున్నారు, ఎవరు సంప్రదించవచ్చు మరియు స్థానిక వివరాలను రాయండి...",
  "form.minPriceLabel": "కనీస ధర / ఆదాయం (INR)",
  "form.maxPriceLabel": "గరిష్ట ధర / ఆదాయం (INR)",
  "form.unitLabel": "యూనిట్ (వర్తిస్తే)",
  "form.unitPlaceholder": "ఉదా: INR/కిలో, INR/లీటర్, INR/నెల",
  "form.capacityLabel": "అందుబాటులో ఉన్న పరిమాణం లేదా సామర్థ్యం",
  "form.capacityPlaceholder": "ఉదా: రోజుకు 40 లీటర్లు లేదా 50 కిలోలు",
  "form.seasonalLabel": "సీజనల్ లభ్యత",
  "form.seasonalPlaceholder": "ఉదా: సంవత్సరం పొడవునా, లేదా రబీ సీజన్",
  "form.serviceAreaLabel": "సేవా ప్రాంతం / డెలివరీ పరిధి",
  "form.serviceAreaPlaceholder": "ఉదా: తణుకు మరియు చుట్టుపక్కల 15 కి.మీ గ్రామాలు",
  "form.stateLabel": "రాష్ట్రం",
  "form.districtLabel": "జిల్లా",
  "form.blockLabel": "మండలం / బ్లాక్",
  "form.villageLabel": "గ్రామం / పంచాయతీ",
  "form.pincodeLabel": "పిన్ కోడ్",
  "form.skillsLabel": "అవసరమైన నైపుణ్యాలు (కామాతో వేరు చేయండి)",
  "form.skillsPlaceholder": "ఉదా: పాలు పితకడం, ప్యాకింగ్, రికార్డులు",
  "form.toolsLabel": "అవసరమైన పరికరాలు (కామాతో వేరు చేయండి)",
  "form.toolsPlaceholder": "ఉదా: సైకిల్, స్మార్ట్‌ఫోన్",
  "form.minQualLabel": "కనీస అర్హత (వర్తిస్తే)",
  "form.minQualPlaceholder": "ఉదా: ప్రత్యేక విద్య అవసరం లేదు",
  "form.langReqPlaceholder": "ఉదా: Telugu, English",
  "form.quickAddLang": "త్వరగా జోడించండి:",
  "form.conditionsLabel": "పని లేదా డెలివరీ నిబంధనలు",
  "form.conditionsPlaceholder": "ఉదా: ఉదయం 6–10 గంటలు, స్థానిక పికప్ లేదా డెలివరీ",
  "form.contactMethodLabel": "విచారణ & సంప్రదింపు ప్రాధాన్యత",
  "form.contactPlatform": "JANAPADA ప్లాట్‌ఫారమ్ విచారణ (ప్రైవేట్)",
  "form.contactPhone": "ఫోన్ కాల్",
  "form.contactWhatsapp": "వాట్సాప్ సందేశం",
  "form.contactInPerson": "గ్రామం / కేంద్రం వద్ద నేరుగా",
  "form.contactNotesLabel": "సంప్రదించడానికి ఉత్తమ సమయం / గమనికలు",
  "form.contactNotesPlaceholder": "ఉదా: ఉదయం 9 నుండి సాయంత్రం 6 లోపు కాల్ చేయండి",
  "form.photosLabel": "సహాయక ఫోటోలు (2 MB లోపు JPEG, PNG, WebP)",
  "form.uploadPhotoBtn": "ఫోటోలు జోడించండి / అప్‌లోడ్ చేయండి",
  "form.uploadingPhoto": "అప్‌లోడ్ అవుతోంది...",
  "form.photosAttached": "ఫోటో(లు) జోడించబడ్డాయి",
  "form.photoDropHint":
    "JPEG, PNG లేదా WebP ఫోటోలను ఎంచుకోండి లేదా ఇక్కడ వదలండి (ఒక్కో ఫోటో గరిష్టంగా 2 MB).",
  "form.photoErrType":
    "మద్దతు లేని చిత్ర ఆకృతి. దయచేసి JPEG, PNG లేదా WebP ఫైల్‌ను ఎంచుకోండి.",
  "form.photoErrSize":
    "ప్రతి చిత్రం ఖాళీగా ఉండకూడదు మరియు 2 MB కంటే తక్కువగా ఉండాలి.",
  "form.removePhotoBtn": "ఫోటో తొలగించండి",
  "form.photoReadySave": "సేవ్ చేసినప్పుడు అప్‌లోడ్ అవుతుంది",
  "form.compressingPhoto": "తక్కువ బ్యాండ్‌విడ్త్ కోసం ఫోటోను సిద్ధం చేస్తోంది...",
  "form.photoStatusReady": "సిద్ధంగా ఉంది",
  "form.photoStatusUploading": "అప్‌లోడ్ అవుతోంది...",
  "form.photoStatusUploaded": "అప్‌లోడ్ అయింది",
  "form.photoStatusFailed": "అప్‌లోడ్ విఫలమైంది",
  "form.retryPhotoBtn": "మళ్లీ అప్‌లోడ్ చేయండి",
  "form.photoRetryHint":
    "మీ జాబితా వివరాలు సేవ్ చేయబడ్డాయి, కానీ ఒకటి లేదా అంతకంటే ఎక్కువ ఫోటోలు అప్‌లోడ్ కాలేదు. మళ్లీ ఎంచుకోకుండానే క్రింద మళ్లీ ప్రయత్నించండి.",
  "form.photoUploadStepStatus": "{total} లో {current}వ ఫోటో అప్‌లోడ్ అవుతోంది...",
  "form.aiApprovalDesc":
    "పై ఉన్న అన్ని వివరాలను మరియు ధర/పరిమాణాలను మీరు సరిచూసి ఖచ్చితమైనవని నిర్ధారించండి.",
  "form.errTitleMin": "దయచేసి స్పష్టమైన జాబితా శీర్షికను (కనీసం 3 అక్షరాలు) నమోదు చేయండి.",
  "form.errDescMin": "దయచేసి కనీసం 10 అక్షరాల వివరణాత్మక వివరణ రాయండి.",
  "form.errAiApproval":
    "సమర్పించే ముందు దయచేసి AI-సహాయక వివరాల ఆమోద పెట్టెను టిక్ చేయండి.",
  "profile.sectionEnterprise": "సంస్థ & జీవనోపాధి వివరాలు",
  "profile.orgNameLabel": "సంస్థ / వ్యాపార పేరు *",
  "profile.orgNamePlaceholder": "ఉదా: తణుకు మహిళా SHG",
  "profile.providerTypeLabel": "ప్రొవైడర్ రకం *",
  "profile.entCategoryLabel": "వ్యాపార వర్గం",
  "profile.entCategoryPlaceholder": "ఉదా: పాల ఉత్పత్తులు, చేనేత, సుగంధ ద్రవ్యాలు",
  "profile.preferredLangLabel": "ప్రాధాన్య భాష *",
  "profile.serviceAreaLabel": "సేవా ప్రాంత వివరణ",
  "profile.serviceAreaPlaceholder": "ఉదా: పశ్చిమ గోదావరి జిల్లా మరియు 20 కి.మీ పరిధి",
  "profile.aboutWorkLabel": "మీ పని గురించి",
  "profile.aboutWorkPlaceholder": "మీ గ్రామీణ సంస్థ లేదా హస్తకళా నేపథ్యాన్ని క్లుప్తంగా వివరించండి...",
  "profile.sectionLocation": "గ్రామం, జిల్లా & రాష్ట్ర ప్రదేశం",
  "profile.stateReqLabel": "రాష్ట్రం *",
  "profile.districtReqLabel": "జిల్లా *",
  "profile.villageGramLabel": "గ్రామం / గ్రామ పంచాయతీ",
  "profile.sectionContactPrivacy": "సంప్రదింపు సమాచారం & గోప్యతా నియంత్రణలు",
  "profile.contactPhoneLabel": "సంప్రదింపు ఫోన్",
  "profile.contactEmailLabel": "సంప్రదింపు ఇమెయిల్",
  "profile.preferredChannelLabel": "ప్రాధాన్య సంప్రదింపు మార్గం",
  "profile.channelPrivateOnly": "ప్లాట్‌ఫారమ్ విచారణ మాత్రమే (ప్రైవేట్)",
  "profile.channelEmail": "ఇమెయిల్",
  "profile.showPhoneCheck": "ధృవీకరించబడిన జాబితాలలో నా ఫోన్ నంబర్‌ను బహిరంగంగా చూపించు",
  "profile.showEmailCheck": "ధృవీకరించబడిన జాబితాలలో నా ఇమెయిల్‌ను బహిరంగంగా చూపించు",
  "profile.savedMsg": "ప్రొవైడర్ ప్రొఫైల్ మరియు గోప్యతా ప్రాధాన్యతలు సేవ్ చేయబడ్డాయి.",
  "dash.colListing": "జాబితా",
  "dash.colViews": "వీక్షణలు",
  "dash.colEnquiries": "విచారణలు",
  "dash.forListing": "జాబితా:",
  "dash.recentActivityTitle": "ఇటీవలి కార్యకలాపాలు",
  "dash.noActivity": "ఇంకా కార్యకలాపాలు ఏవీ నమోదు కాలేదు.",
  "listings.filterAll": "అన్నీ",
  "listings.filterDraft": "డ్రాఫ్ట్‌లు",
  "listings.filterSubmitted": "సమర్పించినవి",
  "listings.filterUnderReview": "సమీక్షలో ఉన్నవి",
  "listings.filterVerified": "ధృవీకరించబడినవి",
  "listings.filterRejected": "తిరస్కరించబడినవి",
  "listings.filterSuspended": "నిలిపివేయబడినవి",
  "listings.emptyText": "ఎంచుకున్న ఫిల్టర్‌కు జాబితాలు ఏవీ లేవు.",
  "listings.emptyCta": "మీ మొదటి జాబితాను సృష్టించండి",
  "listings.aiNeedsApproval": "ఆమోదం అవసరం",
  "listings.aiApproved": "ఆమోదించబడింది",
  "listings.submitBtn": "సమర్పించండి",
  "listings.previewBtn": "ప్రివ్యూ",
  "create.profileMissingPrefix": "జాబితా సేవ్ చేసే ముందు దయచేసి మీ",
  "create.profileLinkText": "ప్రొవైడర్ ప్రొఫైల్",
  "create.profileMissingSuffix": "పూర్తి చేయండి.",
  "create.aiNotSpecifiedOpt": "పేర్కొనబడలేదు",
  "create.aiClarifyHint":
    "దిగువ వివరాలు మీ వాక్యంలో కనిపించలేదు. వర్తించే వాటిని పూరించి మళ్లీ విశ్లేషించండి లేదా ఫారమ్‌లో సవరించండి.",
  "create.aiClarifyPlaceholder": "వర్తిస్తే విలువను నమోదు చేయండి...",
  "create.aiApplyClarifyBtn": "స్పష్టీకరణలను వర్తింపజేసి డ్రాఫ్ట్ అప్‌డేట్ చేయండి",
  "create.aiNotInvented": "పేర్కొనలేదు (ఊహించి చేర్చలేదు)",
  "create.aiProfileLangHint": "ఫారమ్ మీ ప్రొఫైల్ భాష ({lang})తో ప్రారంభమవుతుంది.",
  "create.aiNoProfileLangHint": "ప్రొఫైల్ భాష సెట్ చేయబడలేదు — అవసరమైతే జోడించండి.",
  "discover.availPlaceholder": "ఉదా: Year-round, Weekend, Winter",
  "discover.keywordsPlaceholder": "ఉదా: సేంద్రియ, పసుపు, హోమ్ స్టే",
  "discover.prefsPlaceholder": "ఉదా: స్థానిక ఉత్పత్తిదారు, మహిళా సంఘం",
  "discover.worksBothHint": "సాధారణ భాష, ఫిల్టర్లు లేదా రెండింటితో పనిచేస్తుంది.",
  "discover.whyNoMatch": "సరిపోలికలు ఎందుకు దొరకలేదు",
  "discover.matchesFoundSuffix": "అర్హమైన సరిపోలికలు దొరికాయి",
  "discover.noExactFound": "ఖచ్చితమైన అర్హమైన సరిపోలికలు లేవు",
  "discover.evaluatedPrefix": "పరిశీలించిన ధృవీకరించబడిన జాబితాలు:",
  "discover.scoresLabel": "స్కోర్లు — ప్రాసంగికత: {rel}%, ప్రదేశం: {loc}%, ప్రాధాన్యత బూస్ట్: {fair}%",
  "detail.enqNamePlaceholder": "ఉదా: అనన్య రావు",
  "detail.enqContactPlaceholder": "ఉదా: +919876543210",
  "detail.enqMessagePlaceholder": "మీకు అవసరమైన పరిమాణం, తేదీలు లేదా ప్రశ్నలను రాయండి.",
  "detail.phoneLabel": "ఫోన్:",
  "detail.emailLabel": "ఇమెయిల్:",
  "detail.refLabel": "విచారణ రిఫరెన్స్:",
  "detail.statusLabel": "స్థితి:",
  "detail.withdrawnAtLabel": "ఉపసంహరించిన సమయం:",
  "withdraw.refPlaceholder": "విచారణ నిర్ధారణలో వచ్చిన UUID",
  "withdraw.tokenPlaceholder": "విచారణ పంపినప్పుడు ఇచ్చిన ప్రైవేట్ కోడ్",
  "withdraw.errRefRequired": "దయచేసి మీ విచారణ రిఫరెన్స్ IDని నమోదు చేయండి.",
  "withdraw.errTokenInvalid":
    "విచారణ పంపినప్పుడు పొందిన చెల్లుబాటు అయ్యే ప్రైవేట్ ఉపసంహరణ కోడ్‌ను నమోదు చేయండి.",
  "withdraw.errConfirmRequired":
    "విచారణ ఉపసంహరణ అంటే ఏమిటో మీరు అర్థం చేసుకున్నారని నిర్ధారించండి.",
  "auth.regErrPhoneOrEmail": "దయచేసి ఫోన్ నంబర్ లేదా ఇమెయిల్ చిరునామాను నమోదు చేయండి.",
  "auth.regPasswordLabel": "పాస్‌వర్డ్ (కనీసం 8 అక్షరాలు) *",
  "auth.regContactHint":
    "మీ ఖాతాను సృష్టించడానికి కనీసం ఫోన్ నంబర్ లేదా ఇమెయిల్ చిరునామాలో ఒకదానిని నమోదు చేయండి.",

  "ptype.producer": "గ్రామీణ ఉత్పత్తిదారు / రైతు",
  "ptype.fpo": "రైతు ఉత్పత్తిదారుల సంస్థ (FPO)",
  "ptype.shg": "స్వయం సహాయక సంఘం (SHG)",
  "ptype.artisan": "చేతివృత్తి కళాకారుడు",
  "ptype.dairy_enterprise": "పాల / పశుపోషణ కేంద్రం",
  "ptype.traditional_food_maker": "సంప్రదాయ ఆహార తయారీదారు",
  "ptype.homestay_owner": "గ్రామీణ హోమ్‌స్టే / పర్యాటక హోస్ట్",
  "ptype.micro_enterprise": "గ్రామీణ సూక్ష్మ వ్యాపారం",
  "ptype.msme": "MSME",
  "ptype.ngo": "NGO / సామాజిక సంస్థ",
  "ptype.local_enterprise": "స్థానిక సేవా సంస్థ",
  "ptype.individual": "వ్యక్తిగత ప్రొవైడర్",

  "status.draft": "డ్రాఫ్ట్",
  "status.submitted": "సమర్పించబడింది",
  "status.under_review": "సమీక్షలో ఉంది",
  "status.verified": "ధృవీకరించబడింది",
  "status.rejected": "తిరస్కరించబడింది",
  "status.suspended": "నిలిపివేయబడింది",
  "status.active": "సక్రియం",
  "status.paused": "నిలిపినది",
  "status.closed": "మూసివేయబడింది",
  "status.new": "కొత్తది",
  "status.read": "చదివినది",
  "status.responded": "స్పందించబడింది",
  "status.withdrawn": "ఉపసంహరించబడింది",

  "nav.enquiries": "విచారణలు",
  "nav.adminVerification": "ధృవీకరణ డెస్క్",
  "nav.analytics": "విశ్లేషణలు",
  "nav.seekerProfile": "అన్వేషకుడి ప్రొఫైల్",
  "auth.roleRestrictedTitle": "మీ ఖాతా పాత్రకు ప్రవేశం పరిమితం",
  "auth.roleRestrictedDesc":
    "ఈ విభాగం వేరే ఖాతా పాత్ర కోసం కేటాయించబడింది. క్రింద మీ వర్క్‌స్పేస్‌కు వెళ్ళండి.",
  "auth.goToMyWorkspace": "నా వర్క్‌స్పేస్‌కు వెళ్ళండి",
  "auth.roleProvider": "ప్రొవైడర్ / సంస్థ",
  "auth.roleSeeker": "జీవనోపాధి అన్వేషకుడు",
  "auth.createSeekerAccountBtn": "అన్వేషకుడి ఖాతా సృష్టించండి",

  "opp.searchPlaceholder": "ధృవీకరించిన జాబితాలు లేదా జిల్లాలను వెతకండి...",
  "opp.clearFilters": "ఫిల్టర్లను క్లియర్ చేయండి",
  "opp.noVerifiedYet": "ఇంకా ధృవీకరించిన అవకాశాలు ప్రచురించబడలేదు.",
  "opp.noFilteredMatch": "ఎంచుకున్న ఫిల్టర్‌కు సరిపోయే ధృవీకరించిన జాబితాలు లేవు.",
  "discover.prevPage": "మునుపటి",
  "discover.nextPage": "తదుపరి",

  "admin.badge": "నిర్వాహక సమీక్ష & విశ్వసనీయత",
  "admin.heading": "అవకాశాల ధృవీకరణ క్యూ",
  "admin.subtitle": "ప్రజలకు కనిపించే ముందు సమర్పించిన గ్రామీణ జాబితాలను సమీక్షించండి",
  "admin.loading": "ధృవీకరణ క్యూ లోడ్ అవుతోంది...",
  "admin.emptyQueue": "ఈ సమీక్ష క్యూలో జాబితాలు లేవు",
  "admin.emptyQueueDesc": "పై స్టేటస్ ఫిల్టర్లను మార్చండి లేదా కొత్త సమర్పణల కోసం వేచి ఉండండి.",
  "admin.submittedOn": "సమర్పించిన తేదీ:",
  "admin.previousFeedback": "మునుపటి సమీక్ష గమనిక",
  "admin.feedbackLabel": "సమీక్షకుడి అభిప్రాయం (తిరస్కరించడానికి లేదా నిలిపివేయడానికి తప్పనిసరి)",
  "admin.feedbackPlaceholder": "ధృవీకరణ గమనిక లేదా ప్రొవైడర్ చేయాల్సిన మార్పులను నమోదు చేయండి...",
  "admin.feedbackRequiredError": "జాబితాను తిరస్కరించే లేదా నిలిపివేసే ముందు దయచేసి స్పష్టమైన కారణాన్ని నమోదు చేయండి.",
  "admin.decisionSaved": "ధృవీకరణ నిర్ణయం నమోదు చేయబడింది.",
  "admin.verifyBtn": "ధృవీకరించి ప్రచురించండి",
  "admin.underReviewBtn": "సమీక్షలో ఉంచండి",
  "admin.rejectBtn": "తిరస్కరించండి",
  "admin.suspendBtn": "నిలిపివేయండి",

  "enq.heading": "కస్టమర్ విచారణలు",
  "enq.subtitle": "సక్రియ విచారణలకు స్పందించండి మరియు వాటి స్థితిని నిర్వహించండి.",
  "enq.viewAll": "అన్ని విచారణలు చూడండి →",
  "enq.consentRecorded": "సమ్మతి నమోదైంది",
  "enq.markResponded": "స్పందించినట్లు గుర్తించండి",
  "enq.closeBtn": "మూసివేయండి",

  "seeker.badge": "వ్యక్తిగత పరిమితి-ఆధారిత సరిపోలిక",
  "seeker.heading": "అన్వేషకుడి నైపుణ్యాలు & పరిమితుల ప్రొఫైల్",
  "seeker.subtitle":
    "ధృవీకరించిన అవకాశాలలో అర్హతను తనిఖీ చేయడానికి మీ నైపుణ్యాలు, ప్రయాణ పరిమితి, వారపు గంటలు మరియు సాధనాలను సేవ్ చేయండి.",
  "seeker.skillsLabel": "మీ నైపుణ్యాలు (కామాతో వేరు చేయండి)",
  "seeker.skillsPlaceholder": "ఉదా: వెదురు కళ, నేత, ప్యాకేజింగ్, పాలు పితకడం",
  "seeker.assetsLabel": "మీ వద్ద ఉన్న సాధనాలు లేదా ఆస్తులు",
  "seeker.assetsPlaceholder": "ఉదా: సైకిల్, కుట్టు యంత్రం, స్మార్ట్‌ఫోన్",
  "seeker.maxTravelLabel": "గరిష్ట ప్రయాణ దూరం (కి.మీ)",
  "seeker.hoursLabel": "వారానికి అందుబాటులో ఉన్న గంటలు",
  "seeker.goalsLabel": "జీవనోపాధి లక్ష్యాలు",
  "seeker.goalsPlaceholder": "ఉదా: గుంటూరు సమీపంలో స్థానిక SHG పని కోసం చూస్తున్నాను",
  "seeker.preferredCategoriesLabel": "ఇష్టమైన జీవనోపాధి రంగాలు (ఐచ్ఛికం)",
  "seeker.saveBtn": "ప్రొఫైల్ సేవ్ చేయండి",
  "seeker.savedMsg": "అన్వేషకుడి ప్రొఫైల్ సేవ్ చేయబడింది.",
  "seeker.matchBtn": "పరిమితి-తనిఖీ సరిపోలికలను కనుగొనండి",
  "seeker.resultsHeading": "అర్హమైన & మూల్యాంకనం చేసిన అవకాశాలు",
  "seeker.noVerifiedListings": "ఎంచుకున్న రంగాలలో ఇంకా ధృవీకరించిన అవకాశాలు సరిపోలలేదు.",
  "seeker.eligibleBadge": "అర్హమైనది",
  "seeker.constraintMismatchBadge": "పరిమితి సరిపోలలేదు",

  "common.loadingPage": "పేజీ లోడ్ అవుతోంది...",
  "create.draftRestoredNotice": "మీరు ఇంతకుముందు టైప్ చేసిన సేవ్ చేయని డ్రాఫ్ట్ ఈ పరికరంలో పునరుద్ధరించబడింది.",
  "create.discardDraftBtn": "సేవ్ చేసిన డ్రాఫ్ట్‌ను తొలగించండి",

  "home.howEyebrow": "సరళమైన 3-దశల విధానం",
  "home.howHeading": "జనపద అన్వేషకులను గ్రామీణ ఉత్పత్తిదారులతో ఎలా కలుపుతుంది",
  "home.howStep1Title": "మీకు ఏమి కావాలో వివరించండి",
  "home.howStep1Desc":
    "తెలుగు, హిందీ లేదా ఆంగ్లంలో సాధారణ భాషలో అడగండి — లేదా ధృవీకరించిన రంగాలను చూడండి.",
  "home.howStep2Title": "పారదర్శకంగా సరిపోల్చండి",
  "home.howStep2Desc":
    "ఖచ్చితమైన బడ్జెట్, ప్రాంతం మరియు లభ్యత తనిఖీలతో ప్రతి సరిపోలిక స్కోర్‌కు స్పష్టమైన కారణం చూపబడుతుంది.",
  "home.howStep3Title": "సమ్మతి & నియంత్రణతో సంప్రదించండి",
  "home.howStep3Desc":
    "స్పష్టమైన సమ్మతితో ధృవీకరించిన స్థానిక ఉత్పత్తిదారులకు విచారణలు పంపండి మరియు ఎప్పుడైనా ఉపసంహరించుకోండి.",
  "home.sectorsEyebrow": "మొత్తం 7 జీవనోపాధి రంగాలు",
  "home.sectorsHeading": "ధృవీకరించిన గ్రామీణ అవకాశాలను అన్వేషించండి",
  "home.browseDirectoryBtn": "పబ్లిక్ డైరెక్టరీ తెరవండి",

  "opp.locationFilterPlaceholder": "ప్రాంతం / జిల్లా...",
  "opp.budgetFilterPlaceholder": "గరిష్ట బడ్జెట్ (₹)",
  "opp.availabilityFilterPlaceholder": "లభ్యత...",
  "opp.loadMoreBtn": "మరిన్ని లోడ్ చేయండి",
  "opp.remainingLabel": "మిగిలినవి",

  "detail.reportHeading": "ఈ జాబితాపై సమస్యను నివేదించండి",
  "detail.reportSub":
    "తప్పు సమాచారం, అందుబాటులో లేని సేవలు లేదా నాణ్యత/భద్రతా సమస్యలను నివేదించి జనపద విశ్వసనీయతను కాపాడండి.",
  "detail.reportToggleBtn": "జాబితాను నివేదించండి",
  "detail.reportSuccessMsg":
    "ధన్యవాదాలు. మీ నివేదిక నిర్వాహకుల సమీక్ష కోసం నమోదు చేయబడింది.",
  "detail.reportDetailsMin": "సమస్యను వివరిస్తూ కనీసం 10 అక్షరాలు రాయండి.",
  "detail.reportFailed": "ప్రస్తుతం మీ నివేదికను సమర్పించలేకపోయాము. మళ్లీ ప్రయత్నించండి.",
  "detail.reportReasonLabel": "నివేదిక కారణం",
  "detail.reportReasonInaccurate": "తప్పు లేదా తప్పుదారి పట్టించే సమాచారం",
  "detail.reportReasonUnavailable": "అందుబాటులో లేదు లేదా మూసివేయబడింది",
  "detail.reportReasonPricing": "తప్పుదారి పట్టించే ధర",
  "detail.reportReasonSafety": "భద్రత లేదా నాణ్యత సమస్య",
  "detail.reportReasonSpam": "స్పామ్ లేదా నకిలీ జాబితా",
  "detail.reportReasonOther": "ఇతర కారణం",
  "detail.reportNameOptional": "మీ పేరు (ఐచ్ఛికం)",
  "detail.reportDetailsLabel": "సమస్య వివరాలు",
  "detail.reportDetailsPlaceholder": "ఏ సమాచారం తప్పుగా లేదా అందుబాటులో లేదో వివరించండి...",
  "detail.reportSubmitBtn": "నివేదికను సమర్పించండి",
  "detail.reportSubmitting": "నివేదిక సమర్పిస్తోంది...",

  "dash.dailySummaryHeading": "తేదీ ఆధారిత వీక్షణలు & విచారణల సారాంశం",

  "analytics.catChartHeading": "వర్గాల వారీగా ఇంప్రెషన్లు & విచారణలు",
  "analytics.geoChartHeading": "భౌగోళిక పంపిణీ (ధృవీకరించిన జిల్లాలు)",
  "analytics.noChartData": "ఇంకా నిజమైన డేటాబేస్ సంఘటనలు నమోదు కాలేదు.",
  "analytics.enquiriesShort": "విచారణలు",
  "analytics.listingsShort": "జాబితాలు",

  "admin.tabQueue": "సమీక్ష క్యూ",
  "admin.tabReports": "నివేదించబడిన అంశాలు",
  "admin.tabAudit": "ఆడిట్ చరిత్ర",
  "admin.noReports": "ఇంకా ఎటువంటి జాబితా నివేదికలు సమర్పించబడలేదు.",
  "admin.reportedBy": "నివేదించినవారు",
  "admin.reportNotesPlaceholder": "నిర్వాహక గమనిక (ఐచ్ఛికం)...",
  "admin.markReviewedBtn": "సమీక్షించినట్లు గుర్తించండి",
  "admin.dismissReportBtn": "తిరస్కరించండి",
  "admin.reportActionFailed": "నివేదిక స్థితిని నవీకరించలేకపోయాము.",
  "admin.noAuditLogs": "ఇంకా ఆడిట్ నమోదులు లేవు.",
  "admin.auditColTime": "సమయం",
  "admin.auditColAction": "చర్య",
  "admin.auditColRole": "పాత్ర",
  "admin.auditColResource": "వనరు",
  "admin.archiveBtn": "ఆర్కైవ్ చేయండి",
  "admin.unarchiveBtn": "ఆర్కైవ్ నుండి తీయండి",
};

const HI: Partial<Record<TranslationKey, string>> = {
  "brand.tagline": "अवसर खोजें। ग्रामीण भारत को सशक्त बनाएं।",
  "brand.subtitle": "ग्रामीण आजीविका एवं अवसर नेटवर्क",
  "footer.meta": "ग्रामीण आजीविका नेटवर्क • अवसर खोजें। ग्रामीण भारत को सशक्त बनाएं।",
  "nav.overview": "अवलोकन",
  "nav.discover": "खोजें",
  "nav.opportunities": "अवसर",
  "nav.architecture": "संरचना",
  "nav.dashboard": "डैशबोर्ड",
  "nav.myListings": "मेरी सूची",
  "nav.profile": "प्रोफ़ाइल",
  "nav.providerDesk": "प्रदाता डेस्क",
  "nav.logout": "लॉग आउट",
  "nav.openMenu": "मेनू खोलें",
  "nav.closeMenu": "मेनू बंद करें",
  "nav.languageSelector": "भाषा चुनें",
  "nav.skipToContent": "मुख्य सामग्री पर जाएं",

  "common.retry": "पुनः प्रयास करें",
  "common.refresh": "रीफ़्रेश",
  "common.loading": "लोड हो रहा है...",
  "common.backToDiscovery": "खोज पृष्ठ पर वापस जाएं",
  "health.checking": "API जाँच रहा है",
  "health.connected": "API जुड़ा हुआ है",
  "health.offline": "API ऑफ़लाइन",
  "health.title": "सिस्टम स्वास्थ्य स्थिति",
  "health.subtitle": "फ़्रंटएंड से बैकएंड कनेक्टिविटी जाँच",
  "health.connecting": "बैकएंड API से जुड़ रहा है...",
  "health.unavailable": "बैकएंड कनेक्शन उपलब्ध नहीं है",
  "health.apiStatus": "API स्थिति",
  "health.database": "डेटाबेस",
  "health.version": "संस्करण",
  "health.environment": "पर्यावरण",
  "health.ariaChecking": "API स्थिति की जाँच हो रही है",
  "health.ariaConnected": "API जुड़ा है। रिफ़्रेश करने के लिए दबाएं।",
  "health.ariaOffline": "API ऑफ़लाइन है। पुनः प्रयास करने के लिए दबाएं।",

  "cat.agriculture_farm_products": "कृषि और कृषि उत्पाद",
  "cat.dairy_allied_livelihoods": "डेयरी और संबद्ध आजीविका",
  "cat.traditional_food": "पारंपरिक भोजन",
  "cat.arts_handicrafts": "कला और हस्तशिल्प",
  "cat.rural_experiences_tourism": "ग्रामीण अनुभव और पर्यटन",
  "cat.local_services": "स्थानीय सेवाएं",
  "cat.training_skill_opportunities": "प्रशिक्षण और कौशल अवसर",

  "home.badge": "JANAPADA (जनपद) • ग्रामीण अवसर नेटवर्क",
  "home.heroTitleStart": "अवसर खोजें।",
  "home.heroTitleAccent": "ग्रामीण भारत को सशक्त बनाएं।",
  "home.heroDesc":
    "ग्रामीण क्षेत्रों की वास्तविक परिस्थितियों के अनुसार सत्यापित कृषि, डेयरी, हस्तशिल्प, प्रशिक्षण और स्थानीय उद्यम अवसरों को जोड़ने वाला नेटवर्क।",
  "home.ctaFind": "ग्रामीण अवसर खोजें",
  "home.ctaProviderDesk": "ग्रामीण प्रदाता सहायता डेस्क",
  "home.pillarsEyebrow": "प्लेटफ़ॉर्म क्षमताएं",
  "home.pillarsHeading": "ग्रामीण वास्तविकताओं के लिए निर्मित",
  "home.pillar1Title": "AI-सहायता प्राप्त सूची निर्माण",
  "home.pillar1Desc":
    "स्थानीय FPO, SHG और ग्रामीण उद्यमियों को सरल भाषा के विवरण से सत्यापित सूची बनाने में मदद करता है।",
  "home.pillar2Title": "नियम-आधारित मिलान",
  "home.pillar2Desc":
    "यात्रा दूरी, स्थानीय भाषा, मौसमी उपलब्धता और आवश्यक उपकरणों का ध्यान रखकर सही मिलान करता है।",
  "home.pillar3Title": "समुदाय-आधारित रैंकिंग",
  "home.pillar3Desc":
    "कम दिखने वाले योग्य स्थानीय प्रदाताओं को उचित अवसर और हर सिफ़ारिश के लिए स्पष्ट कारण देता है।",
  "home.pillar4Title": "ग्रामीण-प्रथम सुलभता",
  "home.pillar4Desc":
    "बहुभाषी स्पष्टता, कम नेटवर्क में कार्यक्षमता और मोबाइल उपयोग के लिए डिज़ाइन किया गया है।",

  "opp.badge": "ग्रामीण आजीविका क्षेत्र",
  "opp.heading": "आजीविका अवसर श्रेणियां",
  "opp.subtitle":
    "सत्यापित प्रदाता इन सात ग्रामीण आजीविका श्रेणियों में अवसर प्रकाशित करते हैं।",
  "opp.unavailableTitle": "सत्यापित सूचियां अस्थायी रूप से उपलब्ध नहीं हैं",
  "opp.verifiedSection": "सत्यापित सूचियां",
  "opp.viewDetailsEnquire": "विवरण देखें और पूछताछ करें",

  "discover.badge": "AI-आधारित ग्रामीण अवसर खोज",
  "discover.fairnessLink": "निष्पक्षता विश्लेषण और बेंचमार्क देखें →",
  "discover.heading": "ग्रामीण अवसर खोजें",
  "discover.subtitle":
    "अपनी आवश्यकता सरल भाषा में लिखें या फ़िल्टर चुनें। JANAPADA पहले पात्रता नियम जांचता है, हर मिलान का कारण बताता है, और स्थानीय प्रदाताओं को सामने लाता है।",
  "discover.tryExample": "एक उदाहरण आज़माएं:",
  "discover.queryLabel": "आप क्या खोज रहे हैं?",
  "discover.queryPlaceholder":
    "उदा.: मुझे गुंटूर के पास किसी स्थानीय उत्पादक से ₹500 के अंदर जैविक हल्दी पाउडर चाहिए।",
  "discover.understandQuery": "आवश्यकता समझें",
  "discover.extracting": "विश्लेषण हो रहा है...",
  "discover.privacyNotice":
    "सुझाव देने और प्रदाता पहुंच का मूल्यांकन करने के लिए खोज विवरण और फ़िल्टर संग्रहीत किए जा सकते हैं। कृपया पासवर्ड या संवेदनशील निजी जानकारी दर्ज न करें।",
  "discover.unrecognized":
    "हम इस अनुरोध को पूरी तरह समझ नहीं सके — कृपया नीचे दिए गए फ़िल्टर जांचें या चुनें।",
  "discover.extractedHeading": "निकाले गए विवरण (खोज से पहले बदले जा सकते हैं):",
  "discover.category": "श्रेणी",
  "discover.allCategories": "सभी श्रेणियां",
  "discover.location": "पसंदीदा स्थान",
  "discover.locationPlaceholder": "उदा.: गुंटूर, विजयवाड़ा, तणुकु",
  "discover.budget": "अधिकतम बजट (INR)",
  "discover.budgetPlaceholder": "उदा.: 500",
  "discover.quantity": "मात्रा (वैकल्पिक)",
  "discover.quantityPlaceholder": "उदा.: 5 किग्रा",
  "discover.availability": "उपलब्धता प्राथमिकता",
  "discover.anyAvailability": "कोई भी उपलब्धता",
  "discover.availImmediate": "तत्काल डिलीवरी / आज उपलब्ध",
  "discover.availYearRound": "पूरे वर्ष उपलब्ध",
  "discover.availWeekend": "सप्ताहांत",
  "discover.availSeasonal": "मौसमी (खरीफ / रबी / सर्दी / गर्मी)",
  "discover.keywords": "उत्पाद / सेवा मुख्य शब्द",
  "discover.preferences": "अतिरिक्त प्राथमिकताएं",
  "discover.findMatches": "मिलान खोजें",
  "discover.searching": "मिलान खोजे जा रहे हैं...",
  "discover.emptyQueryError":
    "खोजने से पहले कृपया अपनी आवश्यकता लिखें या कम से कम एक फ़िल्टर चुनें।",
  "discover.resultsHeading": "सुझाए गए अवसर",
  "discover.eligiblePrefix": "सत्यापित अवसर जांचे गए • योग्य मिलान:",
  "discover.noMatchTitle": "आपकी सभी वर्तमान शर्तों से मेल खाने वाला कोई सत्यापित अवसर नहीं मिला",
  "discover.suggestedNext": "अगले सुझाव",
  "discover.matchLabel": "मिलान",
  "discover.priceLabel": "मूल्य:",
  "discover.priceMissing": "उल्लेख नहीं — पूछताछ से पुष्टि करें",
  "discover.availMissing": "उपलब्धता निर्दिष्ट नहीं",
  "discover.locationMissing": "स्थान निर्दिष्ट नहीं",
  "discover.whyMatch": "यह मिलान क्यों चुना गया?",
  "discover.viewDetails": "विवरण देखें",
  "discover.sendEnquiry": "पूछताछ भेजें",

  "detail.loading": "अवसर का विवरण लोड हो रहा है...",
  "detail.unavailableTitle": "अवसर उपलब्ध नहीं है",
  "detail.backToDiscover": "ग्रामीण अवसर खोज पर वापस जाएं",
  "detail.backToResults": "खोज परिणामों पर वापस जाएं",
  "detail.verifiedBadge": "सत्यापित सूची",
  "detail.providerPrefix": "प्रदाता:",
  "detail.priceRate": "मूल्य / दर",
  "detail.priceUnset": "प्रदाता द्वारा निर्दिष्ट नहीं",
  "detail.locationArea": "स्थान और सेवा क्षेत्र",
  "detail.availability": "उपलब्धता",
  "detail.offeringsCapacity": "उत्पाद, सेवाएं और क्षमता",
  "detail.offeringsLabel": "उत्पाद/सेवाएं:",
  "detail.capacityLabel": "मात्रा / क्षमता:",
  "detail.conditionsLabel": "शर्तें:",
  "detail.contactPrivacy": "संपर्क और गोपनीयता सूचना",
  "detail.preferredChannel": "पसंदीदा माध्यम:",
  "detail.privateContactNote":
    "प्रदाता ने फ़ोन और ईमेल निजी रखे हैं। नीचे पूछताछ भेजें।",
  "detail.infoLimitations": "जानकारी की सीमाएं (प्रदाता से पुष्टि करें)",
  "detail.enquiryHeading": "प्रदाता को पूछताछ भेजें",
  "detail.enquiryDisclaimer":
    "महत्वपूर्ण: पूछताछ भेजने से आपकी रुचि प्रदाता तक पहुँचती है ताकि वे उत्तर दे सकें। यह कोई पक्की खरीद, बुकिंग, आरक्षण या भुगतान नहीं है।",
  "detail.yourName": "आपका नाम *",
  "detail.yourContact": "आपका फ़ोन नंबर या ईमेल *",
  "detail.yourMessage": "आपका संदेश / मात्रा / तिथियां *",
  "detail.enquiryConsentSummary":
    "प्रदाता द्वारा उत्तर देने के लिए आपका नाम, संपर्क विवरण और संदेश इस प्रदाता के साथ साझा किया जाएगा। पूछताछ भेजना कोई पक्की खरीद, बुकिंग या भुगतान नहीं है।",
  "detail.enquiryConsentLabel":
    "मैं अपनी पूछताछ का उत्तर पाने के लिए अपना नाम, संपर्क विवरण और संदेश इस प्रदाता के साथ साझा करने की सहमति देता/देती हूँ",
  "detail.enquiryConsentRequired":
    "इस प्रदाता के साथ अपनी पूछताछ साझा करने के लिए कृपया सहमति बॉक्स चुनें।",
  "detail.sendEnquiryBtn": "पूछताछ भेजें",
  "detail.sendingEnquiry": "भेजा जा रहा है...",
  "detail.enquirySuccessTitle": "पूछताछ सफलतापूर्वक भेजी गई",
  "detail.enquiryDelivered": "आपकी पूछताछ इन्हें भेजी गई है:",
  "detail.currentEnquiryStatus": "वर्तमान पूछताछ स्थिति:",
  "detail.pendingNote": "(प्रदाता के उत्तर की प्रतीक्षा है — यह पक्की बुकिंग या खरीद नहीं है)।",
  "detail.privateWithdrawCode": "निजी वापसी कोड:",
  "detail.saveCodeHint":
    "बाद में अपनी पूछताछ वापस लेने या सहमति निरस्त करने के लिए अपनी संदर्भ ID और निजी वापसी कोड सुरक्षित रखें।",
  "detail.withdrawBtn": "पूछताछ वापस लें और सहमति निरस्त करें",
  "detail.confirmWithdrawTitle": "पूछताछ वापसी की पुष्टि करें",
  "detail.confirmWithdrawDesc":
    "इस पूछताछ को वापस लेने से प्रदाता के साथ आपका संपर्क विवरण साझा करने की सहमति निरस्त हो जाती है और यह प्रदाता की सक्रिय सूची से हट जाती है। ऑडिट पारदर्शिता के लिए यह कार्रवाई और समय रिकॉर्ड किए जाते हैं (रिकॉर्ड चुपचाप हटाया नहीं जाता)। पूछताछ वापस लेना किसी पक्की खरीद, बुकिंग या भुगतान को रद्द करना नहीं है।",
  "detail.confirmWithdrawBtn": "वापसी की पुष्टि करें",
  "detail.withdrawingBtn": "वापस लिया जा रहा है...",
  "detail.keepActiveBtn": "पूछताछ सक्रिय रखें",
  "detail.withdrawnTitle": "पूछताछ वापस ली गई और सहमति निरस्त हुई",
  "detail.alreadySubmittedHint": "क्या आप पहले ही पूछताछ भेज चुके हैं?",
  "detail.withdrawExistingLink":
    "संदर्भ ID और वापसी कोड से पुरानी पूछताछ वापस लें",

  "withdraw.badge": "ग्राहक सहमति और पूछताछ नियंत्रण",
  "withdraw.heading": "पूछताछ वापस लें और सहमति निरस्त करें",
  "withdraw.subtitle":
    "पूछताछ भेजते समय प्राप्त संदर्भ ID और निजी वापसी कोड दर्ज करें। इस पृष्ठ पर कोई अतिरिक्त व्यक्तिगत जानकारी (नाम, फ़ोन या ईमेल) नहीं ली जाती।",
  "withdraw.meaningTitle": "पूछताछ वापस लेने का अर्थ",
  "withdraw.meaning1":
    "यह प्रदाता के साथ आपकी पूछताछ साझा करने की सहमति को वापस लेता है और सक्रिय पूछताछ सूची से हटाता है।",
  "withdraw.meaning2":
    "यह रिकॉर्ड को चुपचाप मिटाता नहीं है: ऑडिट पारदर्शिता के लिए स्थिति और समय सुरक्षित रहते हैं।",
  "withdraw.meaning3":
    "यह किसी पक्की खरीद, बुकिंग या भुगतान को रद्द नहीं करता (पूछताछ कभी पक्की बुकिंग नहीं थी)।",
  "withdraw.refIdLabel": "पूछताछ संदर्भ ID *",
  "withdraw.tokenLabel": "निजी वापसी कोड *",
  "withdraw.confirmCheckLabel":
    "मैं पुष्टि करता/करती हूँ कि मैं यह पूछताछ वापस लेना, सक्रिय प्रदाता प्रदर्शन से सहमति निरस्त करना, तथा इस कार्रवाई और समय को दर्ज करना चाहता/चाहती हूँ।",
  "withdraw.submitBtn": "पूछताछ वापसी की पुष्टि करें",

  "auth.checkingSession": "आपका JANAPADA सत्र जाँचा जा रहा है...",
  "auth.verifyFailedTitle": "सत्र की पुष्टि नहीं हो सकी",
  "auth.verifyFailedNote":
    "अस्थायी नेटवर्क या सर्वर समस्या के कारण आपका सत्र स्थानीय रूप से सुरक्षित रखा गया है ताकि आपको दोबारा लॉगिन न करना पड़े।",
  "auth.retryConnection": "कनेक्शन पुनः प्रयास करें",
  "auth.goToSignIn": "साइन इन पर जाएं",
  "auth.sessionExpiredNotice":
    "आपका सत्र समाप्त हो गया है या लॉग आउट हो गया है। जारी रखने के लिए कृपया पुनः साइन इन करें।",
  "auth.deskBadge": "ग्रामीण प्रदाता सहायता डेस्क",
  "auth.loginHeading": "अपने प्रदाता डेस्क में साइन इन करें",
  "auth.registerHeading": "ग्रामीण प्रदाता के रूप में पंजीकरण करें",
  "auth.subtitle":
    "ग्रामीण उत्पादकों, FPO, SHG, कारीगरों, डेयरी उद्यमों और स्थानीय सेवा प्रदाताओं के लिए।",
  "auth.tabSignIn": "साइन इन",
  "auth.tabRegister": "पंजीकरण",
  "auth.identifierLabel": "फ़ोन नंबर या ईमेल *",
  "auth.passwordLabel": "पासवर्ड *",
  "auth.signingIn": "साइन इन हो रहा है...",
  "auth.fullNameLabel": "आपका पूरा नाम *",
  "auth.phoneLabel": "फ़ोन नंबर",
  "auth.emailLabel": "ईमेल (वैकल्पिक)",
  "auth.preferredLanguageLabel": "पसंदीदा भाषा",
  "auth.orgNameLabel": "संगठन / समूह का नाम (वैकल्पिक)",
  "auth.providerTypeLabel": "प्रदाता प्रकार",
  "auth.regConsentTitle": "डेटा संग्रहण और गोपनीयता सूचना",
  "auth.regConsentSummary":
    "JANAPADA आपका नाम, फ़ोन नंबर या ईमेल, पसंदीदा भाषा और वैकल्पिक संगठन विवरण केवल आपके खाते को प्रमाणित करने और आपकी ग्रामीण आजीविका प्रोफ़ाइल व सूचियों को प्रबंधित करने के लिए संग्रहीत करता है। जब तक आप सार्वजनिक न चुनें, निजी संपर्क विवरण छिपे रहते हैं।",
  "auth.regConsentCheckbox":
    "मैं प्रदाता डेस्क संचालित करने के लिए ऊपर बताए अनुसार अपने खाते और प्रदाता विवरण को संग्रहीत करने की सहमति देता/देती हूँ",
  "auth.regConsentError":
    "पंजीकरण से पहले कृपया डेटा संग्रहण सहमति सूचना स्वीकार करें।",
  "auth.createAccountBtn": "प्रदाता खाता बनाएं",
  "auth.creatingAccountBtn": "खाता बन रहा है...",

  "dash.loading": "आपका प्रदाता डेस्क लोड हो रहा है...",
  "dash.retryLoad": "डैशबोर्ड पुनः लोड करें",
  "dash.eyebrow": "प्रदाता सहायता डेस्क",
  "dash.signedInAs": "साइन इन उपयोगकर्ता:",
  "dash.editProfile": "प्रोफ़ाइल संपादित करें",
  "dash.completeProfile": "प्रोफ़ाइल पूरा करें",
  "dash.createListing": "नई सूची बनाएं",
  "dash.completePromptTitle": "पहले अपना ग्रामीण प्रदाता प्रोफ़ाइल पूरा करें",
  "dash.completePromptDesc":
    "अवसर सूची बनाने से पहले अपना गांव, जिला, राज्य, उद्यम श्रेणी और संपर्क गोपनीयता सेटिंग जोड़ें।",
  "dash.setupProfileBtn": "प्रोफ़ाइल सेट करें",
  "dash.kpiTotal": "कुल सूचियां",
  "dash.kpiDrafts": "ड्राफ़्ट",
  "dash.kpiReview": "समीक्षाधीन",
  "dash.kpiVerified": "सत्यापित",
  "dash.kpiRejected": "अस्वीकृत",
  "dash.kpiNewEnquiries": "नई पूछताछ",
  "dash.perfHeading": "सूची प्रदर्शन",
  "dash.perfSub": "सत्यापित सूचियों पर वास्तविक दृश्य और पूछताछ",
  "dash.manageAllListings": "सभी सूचियां प्रबंधित करें →",
  "dash.noPerfYet":
    "अभी तक कोई दृश्य या पूछताछ दर्ज नहीं हुई है। सत्यापित सूचियों पर गतिविधि होने पर आंकड़े यहां दिखेंगे।",
  "dash.recentEnquiries": "हाल की पूछताछ",
  "dash.noEnquiries": "अभी तक कोई पूछताछ प्राप्त नहीं हुई है।",
  "dash.markAsRead": "पठित चिह्नित करें",
  "dash.aiCardBadge": "AI-सहायता प्राप्त सूची सहायक",
  "dash.aiCardTitle": "अपनी सेवा या उत्पाद सरल शब्दों में लिखें",
  "dash.aiCardDesc":
    "सरल भाषा में लिखें। JANAPADA मुख्य विवरण निकालेगा, केवल छूटी हुई जानकारी पूछेगा और सबमिट से पहले आपकी स्वीकृति लेगा।",
  "dash.aiCardBtn": "AI ड्राफ़्ट आज़माएं",
  "profile.heading": "ग्रामीण प्रदाता प्रोफ़ाइल",
  "profile.subtitle":
    "अपना संगठन, गांव/जिला स्थान, पसंदीदा भाषा और संपर्क गोपनीयता सेटिंग प्रबंधित करें।",
  "profile.saveBtn": "प्रदाता प्रोफ़ाइल सहेजें",
  "profile.savingBtn": "सहेजा जा रहा है...",

  "listings.eyebrow": "सूची प्रबंधन",
  "listings.heading": "आपकी अवसर सूचियां",
  "listings.newBtn": "नई सूची",
  "listings.includeArchived": "संग्रहीत दिखाएं",
  "listings.loading": "सूचियां लोड हो रही हैं...",
  "listings.createTitle": "आजीविका अवसर सूची बनाएं",
  "listings.editTitle": "आजीविका अवसर सूची संपादित करें",
  "listings.modeStructured": "संरचित सूची फ़ॉर्म",
  "listings.modeAi": "AI-सहायता प्राप्त ड्राफ़्ट",
  "listings.aiStep1Title": "चरण 1: सरल भाषा में अपनी सेवा/उत्पाद का वर्णन करें",
  "listings.aiStep1Desc":
    "मूल्य, मात्रा, स्थान, मौसम और भाषा बताएं। जो जानकारी आप नहीं देते उसे कभी मनगढ़ंत नहीं जोड़ा जाएगा।",
  "listings.aiDescriptionLabel": "आपका विवरण *",
  "listings.aiInputLang": "इनपुट भाषा",
  "listings.aiExtractBtn": "विवरण निकालें",
  "listings.aiExtractingBtn": "निकाला जा रहा है...",
  "listings.aiStep2Title": "चरण 2: छूटी हुई जानकारी स्पष्ट करें",
  "listings.aiStep3Title": "चरण 3: फ़ॉर्म खोलने से पहले ड्राफ़्ट की समीक्षा करें",
  "listings.aiOriginalWording": "आपका मूल विवरण",
  "listings.aiGeneratedDesc": "तैयार किया गया विवरण",
  "listings.aiExtractedLangs": "पहचानी गई भाषाएं",
  "listings.aiNotStated": "विवरण में उल्लेख नहीं",
  "listings.aiContinueBtn": "पूर्ण फ़ॉर्म पर जाएं और स्वीकृत करें",
  "form.sec1": "1. मुख्य सूची विवरण",
  "form.titleLabel": "सूची शीर्षक *",
  "form.categoryLabel": "अवसर श्रेणी *",
  "form.descLabel": "विस्तृत विवरण *",
  "form.sec2": "2. मूल्य, क्षमता और मौसमी उपलब्धता",
  "form.sec3": "3. स्थान और सेवा क्षेत्र",
  "form.sec4": "4. आवश्यकताएं, भाषाएं और शर्तें",
  "form.langReqLabel": "भाषा आवश्यकताएं (अल्पविराम से अलग करें)",
  "form.sec5": "5. संपर्क प्राथमिकताएं और फोटो",
  "form.aiApprovalTitle": "प्रदाता की स्पष्ट स्वीकृति आवश्यक है (AI ड्राफ़्ट)",
  "form.aiApprovalCheck":
    "मैंने इस AI-सहायता प्राप्त सूची के विवरण की समीक्षा की है और इसे स्वीकृत करता/करती हूँ।",
  "form.saveDraftBtn": "ड्राफ़्ट के रूप में सहेजें",
  "form.saveSubmitBtn": "सहेजें और समीक्षा के लिए भेजें",
  "form.saveChangesBtn": "बदलाव सहेजें",

  "home.pillarsSubtitle":
    "JANAPADA की हर परत वास्तविक ग्रामीण बाधाओं, स्थानीय भरोसे और पारदर्शी AI मूल्यांकन के लिए बनाई गई है।",
  "home.milestoneBadge": "आधारशिला चरण",
  "home.milestoneHeading": "सभी मुख्य सेवाओं के लिए तैयार",
  "home.milestoneDesc":
    "प्रदाता सहायता, ग्राहक खोज और नियम-आधारित मिलान के लिए तकनीकी आधार पूरी तरह सत्यापित है।",
  "home.milestone1": "React + Vite + TypeScript + Tailwind CSS रिस्पॉन्सिव इंटरफ़ेस",
  "home.milestone2": "Pydantic सत्यापन और स्पष्ट त्रुटि प्रबंधन के साथ FastAPI बैकएंड",
  "home.milestone3": "SQLite स्थानीय डेटाबेस और PostgreSQL-संगत Alembic माइग्रेशन",
  "home.milestone4": "अलग Python AI मॉड्यूल, पात्रता जांच और मूल्यांकन मेट्रिक्स",
  "catSummary.agriculture_farm_products":
    "फसल उपज, जैविक अनाज, नर्सरी, शहद और FPO संग्रहण।",
  "catSummary.dairy_allied_livelihoods":
    "ताज़ा गाय का दूध, बिलोना घी, चारा, डेयरी संग्रहण और पशुपालन सहायता।",
  "catSummary.traditional_food":
    "अचार, पापड़, गुड़, मोटे अनाज का आटा और SHG पारंपरिक व्यंजन।",
  "catSummary.arts_handicrafts":
    "हथकरघा बुनाई, बांस शिल्प, मिट्टी के बर्तन, टेराकोटा और कढ़ाई।",
  "catSummary.rural_experiences_tourism":
    "ग्रामीण होमस्टे, फार्म स्टे, स्थानीय विरासत भ्रमण और ईको-पर्यटन।",
  "catSummary.local_services":
    "सोलर मरम्मत, सिलाई, बिजली सेवा और ग्रामीण परिवहन।",
  "catSummary.training_skill_opportunities":
    "ब्लॉक स्तरीय व्यावसायिक प्रशिक्षण, प्रशिक्षुता और कार्यशालाएं।",

  "about.eyebrow": "सिस्टम संरचना",
  "about.heading": "JANAPADA तकनीकी स्टैक",
  "about.subtitle":
    "यूज़र इंटरफ़ेस, HTTP API, पोर्टेबल डेटाबेस और ऑफ़लाइन-मूल्यांकन योग्य AI के बीच स्पष्ट विभाजन।",
  "about.layer1Title": "फ़्रंटएंड शेल",
  "about.layer1Tech": "React, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons",
  "about.layer1Desc":
    "मोबाइल-प्रथम रिस्पॉन्सिव UI, टाइप्ड API क्लाइंट, त्रुटि सुरक्षा और लाइव सर्वर स्वास्थ्य जाँच।",
  "about.layer2Title": "बैकएंड REST API",
  "about.layer2Tech": "Python 3.12, FastAPI, Pydantic v2, संरचित त्रुटि प्रबंधन",
  "about.layer2Desc":
    "पर्यावरण-आधारित सेटिंग्स, CORS नीति, OpenAPI दस्तावेज़ और संस्करणित /api/v1 मार्ग।",
  "about.layer3Title": "डेटाबेस और माइग्रेशन",
  "about.layer3Tech": "SQLAlchemy 2.0, Alembic, SQLite (स्थानीय), PostgreSQL (प्रोडक्शन)",
  "about.layer3Desc":
    "स्थानों, उपयोगकर्ताओं, प्रदाताओं, ग्राहकों, अवसरों और सिफ़ारिश लॉग के लिए पोर्टेबल स्कीमा।",
  "about.layer4Title": "अलग AI पैकेज",
  "about.layer4Tech": "शुद्ध Python अनुबंध, नियम-आधारित मिलान और मूल्यांकन",
  "about.layer4Desc":
    "सूची सहायता, जानकारी निकासी, पात्रता मिलान, समुदाय रैंकिंग और व्याख्याओं के लिए समर्पित ai/ मॉड्यूल।",

  "analytics.eyebrow": "निष्पक्षता और मूल्यांकन",
  "analytics.heading": "प्रदाता खोज निष्पक्षता और मिलान बेंचमार्क",
  "analytics.subtitle":
    "लाइव डेटाबेस आंकड़ों के साथ Baseline बनाम Proposed मूल्यांकन बेंचमार्क।",
  "analytics.loading": "निष्पक्षता विश्लेषण और मूल्यांकन मेट्रिक्स लोड हो रहे हैं...",
  "analytics.unableToLoad": "खोज विश्लेषण लोड नहीं किया जा सका।",
  "analytics.liveHeading": "लाइव खोज और दृश्यता विश्लेषण",
  "analytics.liveBadge": "लाइव डेटाबेस टेलीमेट्री",
  "analytics.kpiProviders": "पात्र प्रदाता",
  "analytics.kpiListings": "पात्र सूचियां",
  "analytics.kpiSurfaced": "प्रदर्शित प्रदाता",
  "analytics.kpiImpressions": "कुल प्रदर्शन",
  "analytics.kpiCoverage": "श्रेणी कवरेज",
  "analytics.kpiHhi": "प्रदर्शन सघनता (HHI)",
  "analytics.distHeading": "प्रदाता के अनुसार प्रदर्शन वितरण",
  "analytics.colProvider": "प्रदाता",
  "analytics.colImpressions": "प्रदर्शन",
  "analytics.colShare": "हिस्सा",
  "analytics.benchHeading": "पुनरुत्पादनीय मूल्यांकन: Baseline बनाम Proposed",
  "analytics.benchBadge": "सिंथेटिक बेंचमार्क डेटासेट",
  "analytics.colMetric": "मेट्रिक",
  "analytics.metricConstraint": "नियम संतुष्टि दर",
  "analytics.metricDiversity": "प्रदाता प्रदर्शन विविधता",
  "analytics.metricCoverage": "श्रेणी कवरेज",
  "analytics.metricHhi": "प्रदर्शन सघनता HHI (कम मान अधिक समानता)",
  "analytics.interpretHeading": "इन परिणामों को कैसे समझें",
  "analytics.interpret1Title": "लाइव डेटाबेस विश्लेषण बनाम सिंथेटिक बेंचमार्क:",
  "analytics.interpret1Body":
    "ऊपरी भाग (लाइव खोज और दृश्यता विश्लेषण) डेटाबेस में दर्ज वास्तविक खोज और प्रदर्शनों को मापता है। ऊपर दी गई तुलना तालिका एक अलग सिंथेटिक बेंचमार्क डेटासेट (5 परीक्षण प्रश्नों पर 8 नमूना सूचियां) का माप है और यह वास्तविक आजीविका प्रभाव का प्रमाण नहीं है।",
  "analytics.interpret2Title": "प्रासंगिकता और नियम संतुष्टि में सुधार:",
  "analytics.interpret2Body":
    "इस सिंथेटिक बेंचमार्क में प्रस्तावित विधि Precision@{k} ({pPrec} बनाम {bPrec}), नियम संतुष्टि दर ({pCsr} बनाम {bCsr}), और औसत प्रासंगिकता NDCG@{k} ({pNdcg} बनाम {bNdcg}) में सुधार दिखाती है।",
  "analytics.interpret3Title":
    "प्रदाता विविधता और पात्रता ({bUniq}/{bTotal} बनाम {pUniq}/{pTotal}):",
  "analytics.interpret3Body":
    "बेसलाइन ने {bUniq}/{bTotal} प्रदाताओं को केवल इसलिए दिखाया क्योंकि उसने बजट से अधिक / अपात्र प्रदाता को भी दिखा दिया। प्रस्तावित विधि पहले चरण A के पात्रता नियम लागू करती है और अपात्र सूचियां दिखाए बिना सभी {pUniq} पात्र प्रदाताओं ({pUniq}/{pTotal}) को सामने लाती है।",
  "analytics.interpret4Title": "प्रदर्शन सघनता HHI ({pHhi} बनाम {bHhi}):",
  "analytics.interpret4Body":
    "कम HHI का अर्थ प्रदाताओं के बीच अधिक समान प्रदर्शन है। यहां प्रस्तावित HHI ({pHhi}) बेसलाइन HHI ({bHhi}) से अधिक है और यह कोई सुधार नहीं है—क्योंकि बेसलाइन ने एक अपात्र प्रदाता सहित {bUniq} प्रदाताओं में प्रदर्शन बांटा, जबकि प्रस्तावित ने केवल {pUniq} पात्र प्रदाताओं में बांटा। यह बेंचमार्क हर निष्पक्षता मेट्रिक पर श्रेष्ठता सिद्ध नहीं करता।",
  "analytics.interpret5Title": "एकल-प्रदाता लाइव HHI:",
  "analytics.interpret5Body":
    "लाइव डेटाबेस में यदि केवल एक पात्र प्रदाता के प्रदर्शन दर्ज हों (वर्तमान में {eligProv} पात्र प्रदाता और {surfProv} प्रदर्शित), तो HHI = 1 बहु-प्रदाता निष्पक्षता के बजाय एकल-प्रदाता उपस्थिति को दर्शाता है।",

  "preview.loading": "सूची पूर्वावलोकन लोड हो रहा है...",
  "preview.backToListings": "सूचियों पर वापस जाएं",
  "preview.editListing": "सूची संपादित करें",
  "preview.submitReview": "समीक्षा के लिए भेजें",
  "preview.archive": "संग्रहीत करें",
  "preview.unarchive": "संग्रह से निकालें",
  "preview.archivedBadge": "संग्रहीत",
  "preview.aiPendingTitle": "AI-सहायता प्राप्त ड्राफ़्ट आपकी स्पष्ट स्वीकृति की प्रतीक्षा में है",
  "preview.aiPendingDesc":
    "नीचे दिए सभी विवरण जांचें और सत्यापन हेतु भेजने से पहले स्वीकृत करें पर क्लिक करें।",
  "preview.approveAiBtn": "AI ड्राफ़्ट स्वीकृत करें",
  "preview.feedbackTitle": "सत्यापन प्रतिक्रिया",
  "preview.offeredBy": "प्रदाता:",
  "preview.priceLabel": "मूल्य / अपेक्षित आय",
  "preview.capacityLabel": "मात्रा / क्षमता",
  "preview.seasonalLabel": "मौसमी उपलब्धता",
  "preview.notSpecified": "निर्दिष्ट नहीं",
  "preview.offeringsSkillsTitle": "सेवाएं और कौशल",
  "preview.productsServices": "उत्पाद / सेवाएं:",
  "preview.requiredSkills": "आवश्यक कौशल:",
  "preview.toolsEquipment": "उपकरण / संसाधन:",
  "preview.qualLangCondTitle": "योग्यता, भाषाएं और शर्तें",
  "preview.qualifications": "योग्यता:",
  "preview.noneSpecified": "कोई विशेष योग्यता आवश्यक नहीं",
  "preview.languages": "भाषाएं:",
  "preview.conditions": "शर्तें:",
  "preview.photosTitle": "सहायक फ़ोटो",

  "form.sec1Hint":
    "अपनी सेवा या उत्पाद को स्पष्ट शब्दों में लिखें ताकि ग्रामीण ग्राहक तुरंत समझ सकें।",
  "form.titlePlaceholder": "उदा.: ताज़ा गाय का दूध और घी — सीहोर SHG",
  "form.offeringsLabel": "प्रदान किए जाने वाले उत्पाद या सेवाएं (अल्पविराम से अलग करें)",
  "form.offeringsPlaceholder": "उदा.: कच्चा दूध, बिलोना घी, पनीर",
  "form.descPlaceholder":
    "क्या उपलब्ध है, कौन संपर्क कर सकता है और स्थानीय विवरण लिखें...",
  "form.minPriceLabel": "न्यूनतम मूल्य / आय (INR)",
  "form.maxPriceLabel": "अधिकतम मूल्य / आय (INR)",
  "form.unitLabel": "इकाई (यदि लागू हो)",
  "form.unitPlaceholder": "उदा.: INR/माह, INR/किग्रा, INR/लीटर",
  "form.capacityLabel": "उपलब्ध मात्रा या क्षमता",
  "form.capacityPlaceholder": "उदा.: 40 लीटर/दिन या 50 किग्रा",
  "form.seasonalLabel": "मौसमी उपलब्धता",
  "form.seasonalPlaceholder": "उदा.: पूरे वर्ष, या अक्टूबर से मार्च (रबी मौसम)",
  "form.serviceAreaLabel": "सेवा क्षेत्र / डिलीवरी दायरा",
  "form.serviceAreaPlaceholder": "उदा.: इछावर ब्लॉक और 15 किमी के गांव",
  "form.stateLabel": "राज्य",
  "form.districtLabel": "जिला",
  "form.blockLabel": "ब्लॉक / तहसील",
  "form.villageLabel": "गांव / पंचायत",
  "form.pincodeLabel": "पिन कोड",
  "form.skillsLabel": "आवश्यक कौशल (अल्पविराम से अलग करें)",
  "form.skillsPlaceholder": "उदा.: दूध दुहना, पैकिंग, हिसाब रखना",
  "form.toolsLabel": "आवश्यक उपकरण (अल्पविराम से अलग करें)",
  "form.toolsPlaceholder": "उदा.: साइकिल, स्मार्टफोन",
  "form.minQualLabel": "न्यूनतम योग्यता (यदि लागू हो)",
  "form.minQualPlaceholder": "उदा.: किसी औपचारिक शिक्षा की आवश्यकता नहीं",
  "form.langReqPlaceholder": "उदा.: Hindi, English",
  "form.quickAddLang": "जल्दी जोड़ें:",
  "form.conditionsLabel": "कार्य या डिलीवरी की शर्तें",
  "form.conditionsPlaceholder": "उदा.: सुबह 6–10 बजे, स्थानीय पिकअप या डिलीवरी",
  "form.contactMethodLabel": "पूछताछ और संपर्क प्राथमिकता",
  "form.contactPlatform": "JANAPADA प्लेटफ़ॉर्म पूछताछ (निजी)",
  "form.contactPhone": "फ़ोन कॉल",
  "form.contactWhatsapp": "व्हाट्सएप संदेश",
  "form.contactInPerson": "गांव / केंद्र पर व्यक्तिगत भेंट",
  "form.contactNotesLabel": "संपर्क करने का उचित समय / नोट्स",
  "form.contactNotesPlaceholder": "उदा.: सुबह 9 से शाम 6 के बीच कॉल करें",
  "form.photosLabel": "सहायक फ़ोटो (2 MB तक JPEG, PNG, WebP)",
  "form.uploadPhotoBtn": "फ़ोटो जोड़ें / अपलोड करें",
  "form.uploadingPhoto": "अपलोड हो रहा है...",
  "form.photosAttached": "फ़ोटो संलग्न",
  "form.photoDropHint":
    "JPEG, PNG या WebP फ़ोटो चुनें या यहाँ ड्रैग करें (अधिकतम 2 MB प्रति फ़ोटो)।",
  "form.photoErrType":
    "असमर्थित फ़ॉर्मेट। कृपया JPEG, PNG या WebP फ़ोटो चुनें।",
  "form.photoErrSize":
    "प्रत्येक फ़ोटो खाली नहीं होनी चाहिए और 2 MB से अधिक नहीं होनी चाहिए।",
  "form.removePhotoBtn": "फ़ोटो हटाएं",
  "form.photoReadySave": "सहेजने पर अपलोड होगा",
  "form.compressingPhoto": "कम नेटवर्क के लिए फ़ोटो तैयार की जा रही है...",
  "form.photoStatusReady": "तैयार",
  "form.photoStatusUploading": "अपलोड हो रहा है...",
  "form.photoStatusUploaded": "अपलोड हो गया",
  "form.photoStatusFailed": "अपलोड विफल",
  "form.retryPhotoBtn": "पुनः अपलोड करें",
  "form.photoRetryHint":
    "आपकी सूची सहेजी जा चुकी है, लेकिन एक या अधिक फ़ोटो अपलोड नहीं हो सकीं। बिना दोबारा चुने नीचे से पुनः प्रयास करें।",
  "form.photoUploadStepStatus": "{total} में से {current} फ़ोटो अपलोड हो रही है...",
  "form.aiApprovalDesc":
    "पुष्टि करें कि आपने ऊपर निकाले गए सभी विवरण, मूल्य और मात्रा की जांच कर ली है और वे सही हैं।",
  "form.errTitleMin": "कृपया कम से कम 3 अक्षरों का स्पष्ट शीर्षक लिखें।",
  "form.errDescMin": "कृपया कम से कम 10 अक्षरों का विस्तृत विवरण लिखें।",
  "form.errAiApproval":
    "सबमिट करने से पहले कृपया AI-सहायता प्राप्त विवरण की स्वीकृति वाला बॉक्स चुनें।",
  "profile.sectionEnterprise": "संगठन और आजीविका विवरण",
  "profile.orgNameLabel": "संगठन / उद्यम का नाम *",
  "profile.orgNamePlaceholder": "उदा.: इछावर महिला डेयरी SHG",
  "profile.providerTypeLabel": "प्रदाता प्रकार *",
  "profile.entCategoryLabel": "उद्यम श्रेणी",
  "profile.entCategoryPlaceholder": "उदा.: डेयरी और दूध, हथकरघा",
  "profile.preferredLangLabel": "पसंदीदा भाषा *",
  "profile.serviceAreaLabel": "सेवा क्षेत्र विवरण",
  "profile.serviceAreaPlaceholder": "उदा.: सीहोर जिला और 20 किमी क्षेत्र",
  "profile.aboutWorkLabel": "आपके कार्य के बारे में",
  "profile.aboutWorkPlaceholder": "अपने ग्रामीण उद्यम, सदस्यों या शिल्प के बारे में संक्षिप्त जानकारी लिखें...",
  "profile.sectionLocation": "गांव, जिला और राज्य का स्थान",
  "profile.stateReqLabel": "राज्य *",
  "profile.districtReqLabel": "जिला *",
  "profile.villageGramLabel": "गांव / ग्राम पंचायत",
  "profile.sectionContactPrivacy": "संपर्क जानकारी और गोपनीयता नियंत्रण",
  "profile.contactPhoneLabel": "संपर्क फ़ोन",
  "profile.contactEmailLabel": "संपर्क ईमेल",
  "profile.preferredChannelLabel": "पसंदीदा संपर्क माध्यम",
  "profile.channelPrivateOnly": "केवल प्लेटफ़ॉर्म पूछताछ (निजी)",
  "profile.channelEmail": "ईमेल",
  "profile.showPhoneCheck": "सत्यापित सार्वजनिक सूचियों पर मेरा फ़ोन नंबर दिखाएं",
  "profile.showEmailCheck": "सत्यापित सार्वजनिक सूचियों पर मेरा ईमेल दिखाएं",
  "profile.savedMsg": "प्रदाता प्रोफ़ाइल और गोपनीयता प्राथमिकताएं सहेजी गईं।",
  "dash.colListing": "सूची",
  "dash.colViews": "दृश्य",
  "dash.colEnquiries": "पूछताछ",
  "dash.forListing": "सूची:",
  "dash.recentActivityTitle": "हाल की गतिविधि",
  "dash.noActivity": "अभी तक कोई गतिविधि दर्ज नहीं हुई है।",
  "listings.filterAll": "सभी सक्रिय",
  "listings.filterDraft": "ड्राफ़्ट",
  "listings.filterSubmitted": "भेजी गई",
  "listings.filterUnderReview": "समीक्षाधीन",
  "listings.filterVerified": "सत्यापित",
  "listings.filterRejected": "अस्वीकृत",
  "listings.filterSuspended": "निलंबित",
  "listings.emptyText": "वर्तमान फ़िल्टर के लिए कोई सूची नहीं मिली।",
  "listings.emptyCta": "अपनी पहली सूची बनाएं",
  "listings.aiNeedsApproval": "स्वीकृति शेष",
  "listings.aiApproved": "स्वीकृत",
  "listings.submitBtn": "भेजें",
  "listings.previewBtn": "प्रीव्यू",
  "create.profileMissingPrefix": "सूची सहेजने से पहले कृपया अपना",
  "create.profileLinkText": "प्रदाता प्रोफ़ाइल",
  "create.profileMissingSuffix": "बनाएं।",
  "create.aiNotSpecifiedOpt": "निर्दिष्ट नहीं",
  "create.aiClarifyHint":
    "नीचे दी गई जानकारी आपके विवरण में नहीं मिली। लागू विवरण भरकर पुनः विश्लेषण करें या फ़ॉर्म में जोड़ें।",
  "create.aiClarifyPlaceholder": "यदि लागू हो तो लिखें...",
  "create.aiApplyClarifyBtn": "स्पष्टीकरण जोड़कर ड्राफ़्ट ताज़ा करें",
  "create.aiNotInvented": "उल्लेख नहीं (मनगढ़ंत नहीं जोड़ा गया)",
  "create.aiProfileLangHint": "फ़ॉर्म आपकी प्रोफ़ाइल भाषा ({lang}) से शुरू होगा।",
  "create.aiNoProfileLangHint": "प्रोफ़ाइल भाषा सेट नहीं है — आवश्यकता हो तो जोड़ें।",
  "discover.availPlaceholder": "उदा.: Year-round, Weekend, Winter",
  "discover.keywordsPlaceholder": "उदा.: जैविक, हल्दी, होमस्टे",
  "discover.prefsPlaceholder": "उदा.: स्थानीय उत्पादक, महिला समूह",
  "discover.worksBothHint": "सरल भाषा, फ़िल्टर या दोनों के साथ काम करता है।",
  "discover.whyNoMatch": "कोई मिलान क्यों नहीं मिला",
  "discover.matchesFoundSuffix": "पात्र मिलान मिले",
  "discover.noExactFound": "कोई सटीक पात्र मिलान नहीं मिला",
  "discover.evaluatedPrefix": "सत्यापित ग्रामीण सूचियाँ जांची गईं:",
  "discover.scoresLabel": "स्कोर — प्रासंगिकता: {rel}%, स्थान: {loc}%, निष्पक्षता बढ़ावा: {fair}%",
  "detail.enqNamePlaceholder": "उदा.: अनन्या राव",
  "detail.enqContactPlaceholder": "उदा.: +919876543210",
  "detail.enqMessagePlaceholder": "आवश्यक मात्रा, तिथियां या उपलब्धता संबंधी प्रश्न लिखें।",
  "detail.phoneLabel": "फ़ोन:",
  "detail.emailLabel": "ईमेल:",
  "detail.refLabel": "पूछताछ संदर्भ:",
  "detail.statusLabel": "स्थिति:",
  "detail.withdrawnAtLabel": "वापसी समय:",
  "withdraw.refPlaceholder": "पूछताछ पुष्टि से प्राप्त UUID",
  "withdraw.tokenPlaceholder": "पूछताछ भेजते समय मिला निजी कोड",
  "withdraw.errRefRequired": "कृपया अपनी पूछताछ संदर्भ ID दर्ज करें।",
  "withdraw.errTokenInvalid":
    "कृपया पूछताछ भेजते समय मिला मान्य निजी वापसी कोड दर्ज करें।",
  "withdraw.errConfirmRequired":
    "कृपया पुष्टि करें कि आप पूछताछ वापस लेने का अर्थ समझते हैं।",
  "auth.regErrPhoneOrEmail": "कृपया फ़ोन नंबर या ईमेल पता दर्ज करें।",
  "auth.regPasswordLabel": "पासवर्ड (कम से कम 8 अक्षर) *",
  "auth.regContactHint":
    "खाता बनाने के लिए कृपया फ़ोन नंबर या ईमेल पते में से कम से कम एक दर्ज करें।",

  "ptype.producer": "ग्रामीण उत्पादक / किसान",
  "ptype.fpo": "किसान उत्पादक संगठन (FPO)",
  "ptype.shg": "स्वयं सहायता समूह (SHG)",
  "ptype.artisan": "कारीगर / शिल्पकार",
  "ptype.dairy_enterprise": "डेयरी / पशुपालन उद्यम",
  "ptype.traditional_food_maker": "पारंपरिक खाद्य निर्माता",
  "ptype.homestay_owner": "ग्रामीण होमस्टे / पर्यटन मेजबान",
  "ptype.micro_enterprise": "ग्रामीण सूक्ष्म उद्यम",
  "ptype.msme": "MSME",
  "ptype.ngo": "NGO / सामाजिक संस्था",
  "ptype.local_enterprise": "स्थानीय सेवा उद्यम",
  "ptype.individual": "व्यक्तिगत प्रदाता",

  "status.draft": "ड्राफ़्ट",
  "status.submitted": "भेजी गई",
  "status.under_review": "समीक्षाधीन",
  "status.verified": "सत्यापित",
  "status.rejected": "अस्वीकृत",
  "status.suspended": "निलंबित",
  "status.active": "सक्रिय",
  "status.paused": "रोकी गई",
  "status.closed": "बंद",
  "status.new": "नई",
  "status.read": "पठित",
  "status.responded": "उत्तरित",
  "status.withdrawn": "वापस ली गई",

  "nav.enquiries": "पूछताछ",
  "nav.adminVerification": "सत्यापन डेस्क",
  "nav.analytics": "विश्लेषण",
  "nav.seekerProfile": "अन्वेषक प्रोफ़ाइल",
  "auth.roleRestrictedTitle": "आपके खाता भूमिका के लिए पहुंच सीमित है",
  "auth.roleRestrictedDesc":
    "यह अनुभाग किसी अन्य खाता भूमिका के लिए आरक्षित है। नीचे अपने कार्यक्षेत्र पर जाएं।",
  "auth.goToMyWorkspace": "मेरे कार्यक्षेत्र पर जाएं",
  "auth.roleProvider": "प्रदाता / संगठन",
  "auth.roleSeeker": "आजीविका अन्वेषक",
  "auth.createSeekerAccountBtn": "अन्वेषक खाता बनाएं",

  "opp.searchPlaceholder": "सत्यापित सूचियां या जिले खोजें...",
  "opp.clearFilters": "फ़िल्टर साफ़ करें",
  "opp.noVerifiedYet": "अभी तक कोई सत्यापित अवसर प्रकाशित नहीं हुआ है।",
  "opp.noFilteredMatch": "चयनित फ़िल्टर से कोई सत्यापित सूची मेल नहीं खाती।",
  "discover.prevPage": "पिछला",
  "discover.nextPage": "अगला",

  "admin.badge": "प्रशासक समीक्षा एवं विश्वास",
  "admin.heading": "अवसर सत्यापन कतार",
  "admin.subtitle": "सार्वजनिक खोज में दिखाई देने से पहले सबमिट की गई ग्रामीण सूचियों की समीक्षा करें",
  "admin.loading": "सत्यापन कतार लोड हो रही है...",
  "admin.emptyQueue": "इस समीक्षा कतार में कोई सूची नहीं है",
  "admin.emptyQueueDesc": "ऊपर स्थिति फ़िल्टर बदलें या प्रदाताओं के सबमिट करने पर वापस जांचें।",
  "admin.submittedOn": "सबमिट तिथि:",
  "admin.previousFeedback": "पिछली समीक्षा टिप्पणी",
  "admin.feedbackLabel": "समीक्षक की टिप्पणी (अस्वीकार या निलंबित करते समय आवश्यक)",
  "admin.feedbackPlaceholder": "सत्यापन टिप्पणी या प्रदाता से अपेक्षित सुधार लिखें...",
  "admin.feedbackRequiredError": "सूची को अस्वीकार या निलंबित करने से पहले स्पष्ट कारण लिखें।",
  "admin.decisionSaved": "सत्यापन निर्णय सहेजा गया।",
  "admin.verifyBtn": "सत्यापित एवं प्रकाशित करें",
  "admin.underReviewBtn": "समीक्षाधीन चिह्नित करें",
  "admin.rejectBtn": "अस्वीकार करें",
  "admin.suspendBtn": "निलंबित करें",

  "enq.heading": "ग्राहक पूछताछ",
  "enq.subtitle": "सक्रिय पूछताछ का उत्तर दें और उनकी स्थिति प्रबंधित करें।",
  "enq.viewAll": "सभी पूछताछ देखें →",
  "enq.consentRecorded": "सहमति दर्ज",
  "enq.markResponded": "उत्तरित चिह्नित करें",
  "enq.closeBtn": "बंद करें",

  "seeker.badge": "व्यक्तिगत बाधा-जागरूक मिलान",
  "seeker.heading": "अन्वेषक कौशल एवं बाधा प्रोफ़ाइल",
  "seeker.subtitle":
    "सत्यापित अवसरों में पात्रता जांचने के लिए अपने कौशल, यात्रा दूरी सीमा, साप्ताहिक घंटे और उपलब्ध उपकरण सहेजें।",
  "seeker.skillsLabel": "आपके कौशल (कॉमा से अलग करें)",
  "seeker.skillsPlaceholder": "जैसे: बांस शिल्प, बुनाई, पैकेजिंग, दुग्ध कार्य",
  "seeker.assetsLabel": "उपलब्ध उपकरण या संसाधन",
  "seeker.assetsPlaceholder": "जैसे: साइकिल, सिलाई मशीन, स्मार्टफोन",
  "seeker.maxTravelLabel": "अधिकतम यात्रा दूरी (किमी)",
  "seeker.hoursLabel": "सप्ताह में उपलब्ध घंटे",
  "seeker.goalsLabel": "आजीविका लक्ष्य",
  "seeker.goalsPlaceholder": "जैसे: गुंटूर के पास स्थानीय SHG कार्य की तलाश",
  "seeker.preferredCategoriesLabel": "पसंदीदा आजीविका क्षेत्र (वैकल्पिक)",
  "seeker.saveBtn": "प्रोफ़ाइल सहेजें",
  "seeker.savedMsg": "अन्वेषक प्रोफ़ाइल सहेजी गई।",
  "seeker.matchBtn": "बाधा-जांचित मिलान खोजें",
  "seeker.resultsHeading": "पात्र एवं मूल्यांकित अवसर",
  "seeker.noVerifiedListings": "चयनित क्षेत्रों में अभी कोई सत्यापित अवसर मेल नहीं खाया।",
  "seeker.eligibleBadge": "पात्र",
  "seeker.constraintMismatchBadge": "बाधा मेल नहीं",

  "common.loadingPage": "पृष्ठ लोड हो रहा है...",
  "create.draftRestoredNotice": "आपका पहले से लिखा गया असहेजा ड्राफ़्ट इस डिवाइस पर पुनर्स्थापित किया गया है।",
  "create.discardDraftBtn": "सहेजा ड्राफ़्ट हटाएं",

  "home.howEyebrow": "सरल 3-चरणीय प्रक्रिया",
  "home.howHeading": "जनपद अन्वेषकों को ग्रामीण उत्पादकों से कैसे जोड़ता है",
  "home.howStep1Title": "अपनी आवश्यकता बताएं",
  "home.howStep1Desc":
    "हिंदी, तेलुगु या अंग्रेज़ी में आम भाषा में अपनी ज़रूरत लिखें — या सत्यापित ग्रामीण क्षेत्र देखें।",
  "home.howStep2Title": "पारदर्शी जांच एवं मिलान",
  "home.howStep2Desc":
    "सख्त बजट, स्थान और उपलब्धता जांच के साथ प्रत्येक परिणाम के स्कोर की स्पष्ट व्याख्या मिलती है।",
  "home.howStep3Title": "सहमति एवं नियंत्रण के साथ जुड़ें",
  "home.howStep3Desc":
    "स्पष्ट सहमति के साथ सत्यापित स्थानीय उत्पादकों को पूछताछ भेजें और कभी भी निजी टोकन से वापस लें।",
  "home.sectorsEyebrow": "सभी 7 आजीविका क्षेत्र",
  "home.sectorsHeading": "सत्यापित ग्रामीण अवसर खोजें",
  "home.browseDirectoryBtn": "पब्लिक डायरेक्टरी खोलें",

  "opp.locationFilterPlaceholder": "स्थान / जिला...",
  "opp.budgetFilterPlaceholder": "अधिकतम बजट (₹)",
  "opp.availabilityFilterPlaceholder": "उपलब्धता...",
  "opp.loadMoreBtn": "और दिखाएं",
  "opp.remainingLabel": "शेष",

  "detail.reportHeading": "इस सूची से जुड़ी समस्या रिपोर्ट करें",
  "detail.reportSub":
    "गलत जानकारी, अनुपलब्ध सेवा या सुरक्षा संबंधी चिंता की सूचना देकर जनपद की विश्वसनीयता बनाए रखें।",
  "detail.reportToggleBtn": "सूची रिपोर्ट करें",
  "detail.reportSuccessMsg":
    "धन्यवाद। आपकी रिपोर्ट व्यवस्थापक समीक्षा के लिए दर्ज कर ली गई है।",
  "detail.reportDetailsMin": "कृपया समस्या बताते हुए कम से कम 10 अक्षर लिखें।",
  "detail.reportFailed": "अभी रिपोर्ट सबमिट नहीं हो सकी। कृपया पुनः प्रयास करें।",
  "detail.reportReasonLabel": "रिपोर्ट का कारण",
  "detail.reportReasonInaccurate": "गलत या भ्रामक जानकारी",
  "detail.reportReasonUnavailable": "अनुपलब्ध या बंद",
  "detail.reportReasonPricing": "भ्रामक मूल्य जानकारी",
  "detail.reportReasonSafety": "सुरक्षा या गुणवत्ता चिंता",
  "detail.reportReasonSpam": "स्पैम या डुप्लिकेट",
  "detail.reportReasonOther": "अन्य",
  "detail.reportNameOptional": "आपका नाम (वैकल्पिक)",
  "detail.reportDetailsLabel": "समस्या का विवरण",
  "detail.reportDetailsPlaceholder": "बताएं कि क्या गलत या अनुपलब्ध प्रतीत होता है...",
  "detail.reportSubmitBtn": "रिपोर्ट सबमिट करें",
  "detail.reportSubmitting": "रिपोर्ट सबमिट हो रही है...",

  "dash.dailySummaryHeading": "तिथि-आधारित दृश्य एवं पूछताछ सारांश",

  "analytics.catChartHeading": "श्रेणी इम्प्रेशन और पूछताछ वितरण",
  "analytics.geoChartHeading": "भौगोलिक वितरण (सत्यापित जिले)",
  "analytics.noChartData": "अभी कोई वास्तविक डेटाबेस गतिविधि दर्ज नहीं हुई है।",
  "analytics.enquiriesShort": "पूछताछ",
  "analytics.listingsShort": "सूचियां",

  "admin.tabQueue": "मॉडरेशन कतार",
  "admin.tabReports": "रिपोर्ट की गई सामग्री",
  "admin.tabAudit": "ऑडिट इतिहास",
  "admin.noReports": "अभी कोई सूची रिपोर्ट सबमिट नहीं हुई है।",
  "admin.reportedBy": "रिपोर्टकर्ता",
  "admin.reportNotesPlaceholder": "प्रशासनिक टिप्पणी (वैकल्पिक)...",
  "admin.markReviewedBtn": "समीक्षित चिह्नित करें",
  "admin.dismissReportBtn": "खारिज करें",
  "admin.reportActionFailed": "रिपोर्ट स्थिति अपडेट नहीं हो सकी।",
  "admin.noAuditLogs": "अभी कोई ऑडिट प्रविष्टि दर्ज नहीं हुई है।",
  "admin.auditColTime": "समय",
  "admin.auditColAction": "कार्रवाई",
  "admin.auditColRole": "भूमिका",
  "admin.auditColResource": "संसाधन",
  "admin.archiveBtn": "आर्काइव करें",
  "admin.unarchiveBtn": "आर्काइव हटाएं",
};

const TRANSLATIONS: Record<UiLanguage, Partial<Record<string, string>>> = {
  en: EN,
  te: TE,
  hi: HI,
};

export function normalizeUiLanguage(value: string | null | undefined): UiLanguage | null {
  if (!value) return null;
  const cleaned = value.trim().toLowerCase();
  if (cleaned === "en" || cleaned === "english") return "en";
  if (cleaned === "te" || cleaned === "telugu") return "te";
  if (cleaned === "hi" || cleaned === "hindi") return "hi";
  return null;
}

export function translate(
  lang: UiLanguage,
  key: string,
  vars?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang];
  let template =
    dict && typeof dict[key] === "string" && dict[key]!.length > 0
      ? dict[key]!
      : EN[key as TranslationKey] ?? key;
  if (vars) {
    for (const [varKey, varVal] of Object.entries(vars)) {
      template = template.split(`{${varKey}}`).join(String(varVal));
    }
  }
  return template;
}

export function getLocalizedCategoryLabel(
  lang: UiLanguage,
  categoryValue: string,
  fallbackLabel?: string
): string {
  const key = `cat.${categoryValue}`;
  const dict = TRANSLATIONS[lang];
  if (dict && dict[key]) {
    return dict[key]!;
  }
  if (key in EN) {
    return EN[key as TranslationKey];
  }
  return fallbackLabel ?? categoryValue;
}

export function localizeProviderType(
  lang: UiLanguage,
  providerType: string,
  fallbackLabel?: string
): string {
  const key = `ptype.${providerType}`;
  const dict = TRANSLATIONS[lang];
  if (dict && dict[key]) return dict[key]!;
  if (key in EN) return EN[key as TranslationKey];
  return fallbackLabel ?? providerType.replace(/_/g, " ");
}

export function localizeStatusLabel(
  lang: UiLanguage,
  statusValue: string
): string {
  const key = `status.${statusValue.toLowerCase()}`;
  const dict = TRANSLATIONS[lang];
  if (dict && dict[key]) return dict[key]!;
  if (key in EN) return EN[key as TranslationKey];
  return statusValue.toUpperCase();
}

const BACKEND_ERROR_CODE_MAP: Record<string, Record<"te" | "hi", string>> = {
  network_error: {
    te: "ప్రస్తుతం JANAPADA కు కనెక్ట్ కాలేకపోయాము. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
    hi: "अभी JANAPADA से संपर्क नहीं हो पा रहा है। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।",
  },
  request_timeout: {
    te: "సర్వర్ నుండి స్పందన రావడానికి ఎక్కువ సమయం పట్టింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
    hi: "सर्वर से उत्तर आने में अधिक समय लगा। कृपया पुनः प्रयास करें।",
  },
  invalid_credentials: {
    te: "తప్పు లాగిన్ వివరాలు. మీ ఫోన్ నంబర్/ఇమెయిల్ మరియు పాస్‌వర్డ్ సరిచూడండి.",
    hi: "लॉगिन विवरण सही नहीं हैं। कृपया अपना फ़ोन/ईमेल और पासवर्ड जांचें।",
  },
  account_already_exists: {
    te: "ఈ ఫోన్ నంబర్ లేదా ఇమెయిల్‌తో ఇప్పటికే ఖాతా ఉంది.",
    hi: "इस फ़ोन नंबर या ईमेल से पहले से एक खाता मौजूद है।",
  },
  account_inactive: {
    te: "ఈ ఖాతా నిలిపివేయబడింది.",
    hi: "यह खाता निष्क्रिय कर दिया गया है।",
  },
  session_revoked: {
    te: "మీ సెషన్ గడువు ముగిసింది లేదా లాగ్అవుట్ చేయబడింది. దయచేసి మళ్లీ సైన్ ఇన్ చేయండి.",
    hi: "आपका सत्र समाप्त हो गया है या लॉग आउट हो चुका है। कृपया पुनः साइन इन करें।",
  },
  authentication_required: {
    te: "కొనసాగడానికి దయచేసి సైన్ ఇన్ చేయండి.",
    hi: "आगे बढ़ने के लिए कृपया साइन इन करें।",
  },
  consent_required: {
    te: "సమర్పించే ముందు మీ స్పష్టమైన సమ్మతి అవసరం.",
    hi: "आगे बढ़ने से पहले आपकी स्पष्ट सहमति आवश्यक है।",
  },
  listing_not_found: {
    te: "ధృవీకరించబడిన అవకాశం జాబితా కనుగొనబడలేదు లేదా ప్రస్తుతం అందుబాటులో లేదు.",
    hi: "सत्यापित अवसर सूची नहीं मिली या अब उपलब्ध नहीं है।",
  },
  duplicate_enquiry: {
    te: "ఇదే సంప్రదింపు వివరాలు మరియు సందేశంతో ఈ జాబితాపై ఇప్పటికే విచారణ పంపబడింది.",
    hi: "इसी संपर्क विवरण और संदेश के साथ इस सूची पर पहले ही पूछताछ भेजी जा चुकी है।",
  },
  enquiry_already_withdrawn: {
    te: "ఈ విచారణ ఇప్పటికే ఉపసంహరించబడింది.",
    hi: "यह पूछताछ पहले ही वापस ली जा चुकी है।",
  },
  withdrawal_unauthorized: {
    te: "ఈ విచారణను ఉపసంహరించడానికి మీకు అనుమతి లేదు. సరైన ఉపసంహరణ కోడ్ అవసరం.",
    hi: "आप इस पूछताछ को वापस लेने के लिए अधिकृत नहीं हैं। मान्य वापसी कोड आवश्यक है।",
  },
  enquiry_not_found: {
    te: "విచారణ రికార్డు కనుగొనబడలేదు.",
    hi: "पूछताछ रिकॉर्ड नहीं मिला।",
  },
  consent_modification_forbidden: {
    te: "ప్రొవైడర్లు విచారణలను ఉపసంహరించలేరు లేదా కస్టమర్ సమ్మతిని మార్చలేరు.",
    hi: "प्रदाता ग्राहक की सहमति बदल नहीं सकते या पूछताछ वापस नहीं ले सकते।",
  },
  enquiry_withdrawn: {
    te: "ఈ విచారణ కస్టమర్ ద్వారా ఉపసంహరించబడింది మరియు ఇక యాక్టివ్‌గా లేదు.",
    hi: "यह पूछताछ ग्राहक द्वारा वापस ले ली गई है और अब सक्रिय नहीं है।",
  },
  provider_profile_not_found: {
    te: "దయచేసి ముందుగా మీ ప్రొవైడర్ ప్రొఫైల్ పూర్తి చేయండి.",
    hi: "कृपया पहले अपना प्रदाता प्रोफ़ाइल पूरा करें।",
  },
  ai_approval_required: {
    te: "సమర్పించే ముందు AI-సహాయక జాబితాకు ప్రొవైడర్ స్పష్టమైన ఆమోదం అవసరం.",
    hi: "सबमिट करने से पहले AI-सहायता प्राप्त सूची के लिए प्रदाता की स्पष्ट स्वीकृति आवश्यक है।",
  },
  file_too_large: {
    te: "ఫోటో పరిమాణం గరిష్ట 2 MB పరిమితిని మించి ఉంది.",
    hi: "फ़ोटो का आकार अधिकतम 2 MB सीमा से अधिक है।",
  },
  unsupported_media_type: {
    te: "మద్దతు లేని చిత్ర ఫార్మాట్. దయచేసి JPEG, PNG, లేదా WebP అప్‌లోడ్ చేయండి.",
    hi: "असमर्थित छवि प्रारूप। कृपया JPEG, PNG या WebP अपलोड करें।",
  },
  validation_error: {
    te: "నమోదు చేసిన వివరాలలో లోపం ఉంది. దయచేసి ఫారమ్ ఫీల్డ్‌లను సరిచూడండి.",
    hi: "दर्ज विवरण मान्य नहीं हैं। कृपया फ़ॉर्म फ़ील्ड जांचकर पुनः प्रयास करें।",
  },
  database_unavailable: {
    te: "డేటాబేస్ సేవ తాత్కాలికంగా అందుబాటులో లేదు. కొంతసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
    hi: "डेटाबेस सेवा अस्थायी रूप से उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।",
  },
};

export function localizeApiError(
  lang: UiLanguage,
  message: string,
  code?: string
): string {
  if (lang === "en") return message;
  if (code && code in BACKEND_ERROR_CODE_MAP) {
    return BACKEND_ERROR_CODE_MAP[code][lang];
  }
  return localizeBackendNotice(lang, message);
}

const EXACT_NOTICE_MAP: Record<string, Record<"te" | "hi", string>> = {
  "Price or expected income is not listed by the provider — confirm via enquiry.": {
    te: "ప్రొవైడర్ ధర లేదా ఆదాయాన్ని పేర్కొనలేదు — విచారణ ద్వారా నిర్ధారించుకోండి.",
    hi: "प्रदाता द्वारा मूल्य या आय दर्ज नहीं की गई है — पूछताछ के माध्यम से पुष्टि करें।",
  },
  "Seasonal or schedule availability is not specified by the provider.": {
    te: "ప్రొవైడర్ సీజనల్ లేదా సమయ లభ్యతను పేర్కొనలేదు.",
    hi: "प्रदाता द्वारा मौसमी या समय उपलब्धता निर्दिष्ट नहीं की गई है।",
  },
  "Exact service location is not specified by the provider.": {
    te: "ఖచ్చితమైన సేవా ప్రదేశాన్ని ప్రొవైడర్ పేర్కొనలేదు.",
    hi: "प्रदाता द्वारा सटीक सेवा स्थान निर्दिष्ट नहीं किया गया है।",
  },
  "Direct phone/email contact is private; please use the platform enquiry form.": {
    te: "ప్రత్యక్ష ఫోన్/ఇమెయిల్ గోప్యంగా ఉంచబడింది; దయచేసి ప్లాట్‌ఫారమ్ విచారణ ఫారమ్ ఉపయోగించండి.",
    hi: "सीधा फ़ोन/ईमेल निजी रखा गया है; कृपया प्लेटफ़ॉर्म पूछताछ फ़ॉर्म का उपयोग करें।",
  },
  "Price is not listed by the provider — confirm price before proceeding.": {
    te: "ప్రొవైడర్ ధర పేర్కొనలేదు — కొనసాగే ముందు ధరను నిర్ధారించుకోండి.",
    hi: "प्रदाता द्वारा मूल्य दर्ज नहीं है — आगे बढ़ने से पहले मूल्य की पुष्टि करें।",
  },
  "Price is not specified by the provider.": {
    te: "ప్రొవైడర్ ధరను పేర్కొనలేదు.",
    hi: "प्रदाता द्वारा मूल्य निर्दिष्ट नहीं किया गया है।",
  },
  "Exact village/district location is not specified.": {
    te: "ఖచ్చితమైన గ్రామం/జిల్లా ప్రదేశం పేర్కొనబడలేదు.",
    hi: "सटीक गांव/जिला स्थान निर्दिष्ट नहीं है।",
  },
  "Availability is not specified by the provider — confirm schedule before committing.": {
    te: "ప్రొవైడర్ లభ్యతను పేర్కొనలేదు — నిర్ధారించే ముందు సమయాన్ని అడగండి.",
    hi: "प्रदाता द्वारा उपलब्धता निर्दिष्ट नहीं है — तय करने से पहले समय की पुष्टि करें।",
  },
  "Availability is not specified by the provider — confirm schedule via enquiry.": {
    te: "ప్రొవైడర్ లభ్యతను పేర్కొనలేదు — విచారణ ద్వారా సమయాన్ని నిర్ధారించుకోండి.",
    hi: "प्रदाता द्वारा उपलब्धता निर्दिष्ट नहीं है — पूछताछ के माध्यम से समय की पुष्टि करें।",
  },
  "Provider notes availability is subject to stock — confirm readiness before ordering.": {
    te: "లభ్యత స్టాక్‌పై ఆధారపడి ఉంటుందని ప్రొవైడర్ తెలిపారు — ఆర్డర్ ముందు స్టాక్ నిర్ధారించండి.",
    hi: "प्रदाता ने उपलब्धता स्टॉक पर निर्भर बताई है — ऑर्डर से पहले स्टॉक की पुष्टि करें।",
  },
  "Provider notes availability is subject to stock — confirm stock before ordering.": {
    te: "లభ్యత స్టాక్‌పై ఆధారపడి ఉంటుందని ప్రొవైడర్ తెలిపారు — ఆర్డర్ ముందు స్టాక్ నిర్ధారించండి.",
    hi: "प्रदाता ने उपलब्धता स्टॉक पर निर्भर बताई है — ऑर्डर से पहले स्टॉक की पुष्टि करें।",
  },
  "Helps discover a less-visible eligible local provider.": {
    te: "తక్కువగా కనిపించే అర్హులైన స్థానిక ప్రొవైడర్‌ను గుర్తించడంలో సహాయపడుతుంది.",
    hi: "कम दिखने वाले पात्र स्थानीय प्रदाता को खोजने में मदद करता है।",
  },
  "There are currently no verified rural opportunity listings available in the network.": {
    te: "ప్రస్తుతం నెట్‌వర్క్‌లో ధృవీకరించబడిన గ్రామీణ అవకాశ జాబితాలు అందుబాటులో లేవు.",
    hi: "वर्तमान में नेटवर्क में कोई सत्यापित ग्रामीण अवसर सूची उपलब्ध नहीं है।",
  },
  "No listings in the selected category matched all of your remaining constraints.": {
    te: "ఎంచుకున్న వర్గంలో మీ మిగిలిన అన్ని నియమాలకు సరిపోయే జాబితాలు లేవు.",
    hi: "चयनित श्रेणी में आपकी शेष सभी शर्तों से मेल खाने वाली कोई सूची नहीं मिली।",
  },
  "Your search terms were too specific or did not match any verified rural offerings reliably.": {
    te: "మీ శోధన పదాలు చాలా పరిమితంగా ఉన్నాయి లేదా ధృవీకరించబడిన ఉత్పత్తులతో సరిపోలలేదు.",
    hi: "आपके खोज शब्द बहुत सीमित थे या किसी सत्यापित ग्रामीण सेवा से विश्वसनीय रूप से मेल नहीं खाए।",
  },
  "No verified listings satisfied all active constraints simultaneously.": {
    te: "మీ అన్ని ఫిల్టర్లకు ఒకేసారి సరిపోయే ధృవీకరించబడిన జాబితాలు ఏవీ దొరకలేదు.",
    hi: "एक साथ सभी सक्रिय शर्तों को पूरा करने वाली कोई सत्यापित सूची नहीं मिली।",
  },
  "Immediate availability has not been explicitly confirmed by any matching provider (general descriptions such as 'year-round', 'seasonal', 'subject to stock availability', or unknown availability do not confirm current stock or immediate delivery). You can contact providers directly to confirm stock or choose a broader availability preference.": {
    te: "సరిపోయే ఏ ప్రొవైడర్ కూడా తక్షణ స్టాక్ లేదా డెలివరీని స్పష్టంగా నిర్ధారించలేదు ('సంవత్సరం పొడవునా', 'సీజనల్', 'స్టాక్‌పై ఆధారపడి' వంటి సాధారణ వివరాలు తక్షణ డెలివరీని నిర్ధారించవు). స్టాక్ కోసం ప్రొవైడర్‌ను నేరుగా సంప్రదించండి లేదా విస్తృత లభ్యత ఎంచుకోండి.",
    hi: "किसी भी मेल खाने वाले प्रदाता ने तत्काल स्टॉक या डिलीवरी की स्पष्ट पुष्टि नहीं की है ('पूरे वर्ष', 'मौसमी', 'स्टॉक पर निर्भर' जैसे सामान्य विवरण तत्काल उपलब्धता की पुष्टि नहीं करते)। स्टॉक जानने के लिए प्रदाता से सीधे संपर्क करें या व्यापक उपलब्धता चुनें।",
  },
  "Metrics reflect genuine recorded database events only. No livelihood impact claims are inferred from impression counts alone.": {
    te: "ఈ కొలమానాలు డేటాబేస్‌లో నమోదైన నిజమైన సంఘటనలను మాత్రమే చూపుతాయి. ప్రదర్శన సంఖ్యల ఆధారంగా మాత్రమే జీవనోపాధి ప్రభావ దావాలు చేయబడవు.",
    hi: "ये मेट्रिक्स केवल डेटाबेस में दर्ज वास्तविक घटनाओं को दर्शाते हैं। केवल प्रदर्शन संख्या के आधार पर आजीविका प्रभाव का कोई दावा नहीं किया जाता।",
  },
  "Calculated live from a reproducible synthetic benchmark dataset comparing a popularity/keyword baseline against the constraint-aware community ranking engine.": {
    te: "ప్రజాదరణ/కీవర్డ్ బేస్‌లైన్‌ను నియమ-ఆధారిత కమ్యూనిటీ ర్యాంకింగ్ ఇంజిన్‌తో పోల్చే పునరుత్పాదక సింథటిక్ బెంచ్‌మార్క్ డేటాసెట్ నుండి లెక్కించబడింది.",
    hi: "यह लोकप्रियता/कीवर्ड बेसलाइन की नियम-आधारित समुदाय रैंकिंग इंजन से तुलना करने वाले पुनरुत्पादनीय सिंथेटिक बेंचमार्क डेटासेट से गणना की गई है।",
  },
  "Insufficient impression volume (< 5 impressions) to report reliable conversion rate.": {
    te: "నమ్మకమైన మార్పిడి రేటును నివేదించడానికి తగిన ప్రదర్శనలు (< 5) లేవు.",
    hi: "विश्वसनीय रूपांतरण दर बताने के लिए पर्याप्त प्रदर्शन (< 5) उपलब्ध नहीं हैं।",
  },
  "Your enquiry has been withdrawn and consent for sharing your details with this provider has been retracted. It will no longer appear as an active enquiry to the provider. This record and timestamp remain stored for audit transparency. Note: withdrawing an enquiry does not cancel a purchase, booking, or payment.": {
    te: "మీ విచారణ ఉపసంహరించబడింది మరియు మీ వివరాలను ఈ ప్రొవైడర్‌తో పంచుకోవడానికి ఇచ్చిన సమ్మతి వెనక్కి తీసుకోబడింది. ఇది ప్రొవైడర్‌కు యాక్టివ్ విచారణగా ఇక కనిపించదు. ఆడిట్ పారదర్శకత కోసం ఈ రికార్డు మరియు సమయం నిల్వ ఉంటాయి. గమనిక: విచారణ ఉపసంహరణ అనేది కొనుగోలు, బుకింగ్ లేదా చెల్లింపు రద్దు కాదు.",
    hi: "आपकी पूछताछ वापस ले ली गई है और इस प्रदाता के साथ आपका विवरण साझा करने की सहमति निरस्त कर दी गई है। यह अब प्रदाता की सक्रिय सूची में नहीं दिखेगी। ऑडिट पारदर्शिता के लिए यह रिकॉर्ड और समय सुरक्षित रहते हैं। ध्यान दें: पूछताछ वापस लेना किसी खरीद, बुकिंग या भुगतान को रद्द करना नहीं है।",
  },
};

export function localizeBackendNotice(lang: UiLanguage, message: string): string {
  if (lang === "en" || !message) return message;
  const trimmed = message.trim();
  const exact = EXACT_NOTICE_MAP[trimmed];
  if (exact) return exact[lang];

  // Parameterized discovery explanation & no-match templates
  let m: RegExpMatchArray | null = null;
  if ((m = trimmed.match(/^Matches your selected category \((.+)\)\.$/))) {
    return lang === "te"
      ? `మీరు ఎంచుకున్న వర్గానికి (${m[1]}) సరిపోతుంది.`
      : `आपकी चुनी हुई श्रेणी (${m[1]}) से मेल खाता है।`;
  }
  if ((m = trimmed.match(/^Relevant to the (.+) category\.$/))) {
    return lang === "te"
      ? `${m[1]} వర్గానికి సంబంధించినది.`
      : `${m[1]} श्रेणी से संबंधित है।`;
  }
  if ((m = trimmed.match(/^Fits within your ₹(.+) budget \(starts at ₹(.+)\)\.$/))) {
    return lang === "te"
      ? `మీ ₹${m[1]} బడ్జెట్‌లో సరిపోతుంది (₹${m[2]} నుండి ప్రారంభం).`
      : `आपके ₹${m[1]} बजट में उपयुक्त है (₹${m[2]} से शुरू)।`;
  }
  if ((m = trimmed.match(/^Located in or serving your preferred area \((.+)\)\.$/))) {
    return lang === "te"
      ? `మీరు కోరిన ప్రాంతంలో (${m[1]}) అందుబాటులో ఉంది.`
      : `आपके पसंदीदा क्षेत्र (${m[1]}) में या सेवा प्रदान करता है।`;
  }
  if ((m = trimmed.match(/^Matches your product or preference terms: (.+)\.$/))) {
    return lang === "te"
      ? `మీ ఉత్పత్తి లేదా ప్రాధాన్య పదాలతో సరిపోతుంది: ${m[1]}.`
      : `आपके उत्पाद या प्राथमिकता शब्दों से मेल खाता है: ${m[1]}।`;
  }
  if ((m = trimmed.match(/^Explicitly confirms current stock and immediate availability \((.+)\)\.$/))) {
    return lang === "te"
      ? `ప్రస్తుత స్టాక్ మరియు తక్షణ లభ్యతను స్పష్టంగా నిర్ధారిస్తుంది (${m[1]}).`
      : `वर्तमान स्टॉक और तत्काल उपलब्धता की स्पष्ट पुष्टि करता है (${m[1]})।`;
  }
  if ((m = trimmed.match(/^Matches your availability preference \((.+)\)\.$/))) {
    return lang === "te"
      ? `మీ లభ్యత ప్రాధాన్యతకు (${m[1]}) సరిపోతుంది.`
      : `आपकी उपलब्धता प्राथमिकता (${m[1]}) से मेल खाता है।`;
  }
  if ((m = trimmed.match(/^Meets your active search filters in (.+)\.$/))) {
    return lang === "te"
      ? `${m[1]}లో మీ శోధన ఫిల్టర్లకు అనుగుణంగా ఉంది.`
      : `${m[1]} में आपके सक्रिय खोज फ़िल्टर से मेल खाता है।`;
  }
  if ((m = trimmed.match(/^Your maximum budget of ₹(.+) is below available verified listing prices \(lowest available starts at ₹(.+)\)\.$/))) {
    return lang === "te"
      ? `మీ గరిష్ట బడ్జెట్ ₹${m[1]} అందుబాటులో ఉన్న ధృవీకరించబడిన ధరల కంటే తక్కువగా ఉంది (కనీస ధర ₹${m[2]} నుండి).`
      : `आपका अधिकतम बजट ₹${m[1]} उपलब्ध सत्यापित कीमतों से कम है (न्यूनतम कीमत ₹${m[2]} से शुरू)।`;
  }
  if ((m = trimmed.match(/^Available listings in your selected filters exceed your ₹(.+) budget\.$/))) {
    return lang === "te"
      ? `మీరు ఎంచుకున్న ఫిల్టర్లలోని జాబితాలు మీ ₹${m[1]} బడ్జెట్ కంటే ఎక్కువగా ఉన్నాయి.`
      : `चयनित फ़िल्टर में उपलब्ध सूचियां आपके ₹${m[1]} बजट से अधिक हैं।`;
  }
  if ((m = trimmed.match(/^No verified listings matched your location '(.+)' together with your other criteria\.$/))) {
    return lang === "te"
      ? `మీ ఇతర నియమాలతో పాటు '${m[1]}' ప్రదేశానికి సరిపోయే ధృవీకరించబడిన జాబితాలు లేవు.`
      : `आपकी अन्य शर्तों के साथ '${m[1]}' स्थान से मेल खाने वाली कोई सत्यापित सूची नहीं मिली।`;
  }
  if ((m = trimmed.match(/^No eligible listings matched your availability requirement '(.+)'\.$/))) {
    return lang === "te"
      ? `మీ లభ్యత నియమం '${m[1]}' కు సరిపోయే అర్హమైన జాబితాలు లేవు.`
      : `आपकी उपलब्धता आवश्यकता '${m[1]}' से मेल खाने वाली कोई पात्र सूची नहीं मिली।`;
  }

  return message;
}

const SUGGESTED_ACTION_MAP: Record<
  string,
  Record<"te" | "hi", { label: string; description: string }>
> = {
  clear_budget: {
    te: {
      label: "గరిష్ట బడ్జెట్‌ను పెంచండి లేదా తొలగించండి",
      description: "అర్హులైన ప్రొవైడర్లను చూడటానికి గరిష్ట బడ్జెట్ పరిమితిని తొలగించండి.",
    },
    hi: {
      label: "अधिकतम बजट बढ़ाएं या हटाएं",
      description: "पात्र प्रदाताओं को देखने के लिए अधिकतम बजट सीमा हटाएं।",
    },
  },
  clear_location: {
    te: {
      label: "ప్రదేశ పరిమితిని విస్తరించండి",
      description: "అన్ని జిల్లాలలో శోధించడానికి ప్రదేశ ఫిల్టర్‌ను తొలగించండి.",
    },
    hi: {
      label: "स्थान का दायरा बढ़ाएं",
      description: "सभी जिलों में खोजने के लिए स्थान प्रतिबंध हटाएं।",
    },
  },
  clear_category: {
    te: {
      label: "అన్ని వర్గాలలో వెతకండి",
      description: "సంబంధిత గ్రామీణ అవకాశాలను చూడటానికి వర్గం ఫిల్టర్‌ను తొలగించండి.",
    },
    hi: {
      label: "सभी श्रेणियों में खोजें",
      description: "संबंधित ग्रामीण अवसर देखने के लिए श्रेणी प्रतिबंध हटाएं।",
    },
  },
  clear_availability: {
    te: {
      label: "విస్తృత లభ్యత ఎంచుకుని ప్రొవైడర్‌ను సంప్రదించండి",
      description: "తక్షణ నియమాన్ని తొలగించి సరిపోయే జాబితాలను చూడండి మరియు స్టాక్ కోసం విచారణ పంపండి.",
    },
    hi: {
      label: "व्यापक उपलब्धता चुनें और प्रदाता से संपर्क करें",
      description: "तत्काल शर्त हटाकर सूचियां देखें और वर्तमान स्टॉक पूछने हेतु पूछताछ भेजें।",
    },
  },
  broaden_keywords: {
    te: {
      label: "కీవర్డ్‌లను సరళీకరించండి",
      description: "సరళమైన పదాలు (ఉదా: పసుపు, పాలు, హోమ్ స్టే) ఉపయోగించండి.",
    },
    hi: {
      label: "खोज शब्द सरल करें",
      description: "सरल शब्द उपयोग करें (जैसे: हल्दी, दूध, होमस्टे, हस्तशिल्प)।",
    },
  },
  reset_filters: {
    te: {
      label: "అన్ని ఫిల్టర్లను రీసెట్ చేయండి",
      description: "ప్రస్తుతం ఉన్న అన్ని ధృవీకరించబడిన గ్రామీణ అవకాశాలను చూడండి.",
    },
    hi: {
      label: "सभी फ़िल्टर रीसेट करें",
      description: "वर्तमान में सत्यापित सभी ग्रामीण अवसर देखें।",
    },
  },
  browse_categories: {
    te: {
      label: "జీవనోపాధి వర్గాలను చూడండి",
      description: "ప్రొవైడర్ల ధృవీకరణ పూర్తయ్యే వరకు వర్గాలను అన్వేషించండి.",
    },
    hi: {
      label: "आजीविका श्रेणियां देखें",
      description: "प्रदाता सत्यापन पूरा होने तक उपलब्ध श्रेणियां देखें।",
    },
  },
};

export function localizeSuggestedAction(
  lang: UiLanguage,
  action: { action_key: string; label: string; description: string }
): { label: string; description: string } {
  if (lang === "en") {
    return { label: action.label, description: action.description };
  }
  const entry = SUGGESTED_ACTION_MAP[action.action_key]?.[lang];
  return entry ?? { label: action.label, description: action.description };
}
