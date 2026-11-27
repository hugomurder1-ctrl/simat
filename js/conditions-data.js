/* GENERATED from data/conditions/*.json by tools/build-conditions.js. Edit the JSON, not this file. */
window.SIMAT_CONDITIONS = [
 {
  "id": "beta-thalassaemia",
  "code": "C-01",
  "status": "live",
  "version": "1.0.0",
  "names": {
   "ar": "الثلاسيميا بيتا",
   "en": "β-thalassaemia"
  },
  "gene": "HBB",
  "inheritance": "AR",
  "proband_statuses": [
   "carrier",
   "affected"
  ],
  "penetrance": {
   "en": "Two variants: affected (β-thalassaemia major or intermedia). One variant: carrier, typically asymptomatic.",
   "ar": "متغيّران: إصابة (ثلاسيميا بيتا كبرى أو وسطى). متغيّر واحد: حامل للصفة، بلا أعراض في العادة."
  },
  "de_novo_note": {
   "en": "The engine assumes the variant was inherited. How often a new (de novo) HBB variant occurs was not read from the source text and is left for the clinical reviewer.",
   "ar": "يفترض المحرّك أن المتغيّر موروث. نسبة حدوث متغيّر جديد في HBB لم تُقرأ من نصّ المصدر وتُترك للمراجع السريري."
  },
  "in_premarital_screening": true,
  "min_age_to_invite": 18,
  "min_age_note": {
   "en": "Team default, pending clinical review: under-18s are not invited directly; they are referred through the guardian and clinician.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: من هم دون 18 لا يُدعون مباشرة، بل يُحالون عبر وليّ الأمر والطبيب."
  },
  "cascade_cutoff": 0.25,
  "cutoff_note": {
   "en": "Team default, pending clinical review: equals first- and second-degree relatives of a carrier, the scope already set in the SIMAT rulebook for this condition.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: تساوي أقارب الدرجتين الأولى والثانية لحامل الصفة، وهو النطاق المحدّد في دليل سمات لهذه الحالة."
  },
  "counselling_required": true,
  "assume_unaffected_male_ancestors": false,
  "sources": [
   {
    "id": "GR-BTHAL",
    "title": "Langer AL. Beta-Thalassemia. GeneReviews® [Internet]. University of Washington, Seattle. Updated 2024 Feb 8. NBK1426",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK1426/",
    "accessed": "2026-11-24",
    "read": "abstract (PubMed PMID 20301599); the full Genetic Counseling section could not be opened by an automated reader",
    "supports": "autosomal recessive; sibs of an affected person 25% affected, 50% carrier, 25% neither; carrier testing of at-risk relatives"
   },
   {
    "id": "MOH-HMP-FAQ",
    "title": "Ministry of Health (Saudi Arabia). Healthy Marriage FAQs: tests included in the Healthy Marriage Program",
    "url": "https://www.moh.gov.sa/en/Support/FAQ/FAQ-Healthy-Marriage/Pages/faq01.aspx",
    "accessed": "2026-11-24",
    "read": "page text",
    "supports": "in_premarital_screening"
   },
   {
    "id": "ESHG-CASCADE-2025",
    "title": "de Wert G, van El CG, Clarke A, et al. Cascade counselling and testing. Recommendations of the European Society of Human Genetics. Eur J Hum Genet. 2025",
    "url": "https://doi.org/10.1038/s41431-025-01945-3",
    "accessed": "2026-11-24",
    "read": "abstract and opening section",
    "supports": "stepwise cascade; no direct contact by default; counselling before testing"
   },
   {
    "id": "CDC-CASCADE",
    "title": "US Centers for Disease Control and Prevention. About Cascade Testing",
    "url": "https://www.cdc.gov/cascade-testing/about/index.html",
    "accessed": "2026-11-24",
    "read": "page text",
    "supports": "closest relatives first; testing moves outward by who carries the change; only the side of the family that carries it"
   }
  ],
  "reviewed_by": "",
  "reviewed_on": ""
 },
 {
  "id": "sickle-cell-disease",
  "code": "C-02",
  "status": "live",
  "version": "1.0.0",
  "names": {
   "ar": "فقر الدم المنجلي",
   "en": "Sickle cell disease"
  },
  "gene": "HBB",
  "inheritance": "AR",
  "proband_statuses": [
   "carrier",
   "affected"
  ],
  "penetrance": {
   "en": "Two variants: affected (sickle cell disease). One variant: carrier (sickle cell trait).",
   "ar": "متغيّران: إصابة (فقر الدم المنجلي). متغيّر واحد: حامل للصفة المنجلية."
  },
  "de_novo_note": {
   "en": "The engine assumes the variant was inherited. How often a new (de novo) HBB variant occurs was not read from the source text and is left for the clinical reviewer.",
   "ar": "يفترض المحرّك أن المتغيّر موروث. نسبة حدوث متغيّر جديد في HBB لم تُقرأ من نصّ المصدر وتُترك للمراجع السريري."
  },
  "in_premarital_screening": true,
  "min_age_to_invite": 18,
  "min_age_note": {
   "en": "Team default, pending clinical review: under-18s are not invited directly; they are referred through the guardian and clinician.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: من هم دون 18 لا يُدعون مباشرة، بل يُحالون عبر وليّ الأمر والطبيب."
  },
  "cascade_cutoff": 0.25,
  "cutoff_note": {
   "en": "Team default, pending clinical review: equals first- and second-degree relatives of a carrier, the scope already set in the SIMAT rulebook for this condition.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: تساوي أقارب الدرجتين الأولى والثانية لحامل الصفة، وهو النطاق المحدّد في دليل سمات لهذه الحالة."
  },
  "counselling_required": true,
  "assume_unaffected_male_ancestors": false,
  "sources": [
   {
    "id": "GR-SCD",
    "title": "Bender MA, Carlberg K. Sickle Cell Disease. GeneReviews® [Internet]. University of Washington, Seattle. Updated 2023 Dec 28. NBK1377",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK1377/",
    "accessed": "2026-11-24",
    "read": "abstract (PubMed PMID 20301551); the full Genetic Counseling section could not be opened by an automated reader",
    "supports": "autosomal recessive; sibs of an affected person 25% affected, 50% carrier, 25% neither; testing of at-risk relatives"
   },
   {
    "id": "MOH-HMP-FAQ",
    "title": "Ministry of Health (Saudi Arabia). Healthy Marriage FAQs: tests included in the Healthy Marriage Program",
    "url": "https://www.moh.gov.sa/en/Support/FAQ/FAQ-Healthy-Marriage/Pages/faq01.aspx",
    "accessed": "2026-11-24",
    "read": "page text",
    "supports": "in_premarital_screening"
   },
   {
    "id": "ESHG-CASCADE-2025",
    "title": "de Wert G, van El CG, Clarke A, et al. Cascade counselling and testing. Recommendations of the European Society of Human Genetics. Eur J Hum Genet. 2025",
    "url": "https://doi.org/10.1038/s41431-025-01945-3",
    "accessed": "2026-11-24",
    "read": "abstract and opening section",
    "supports": "stepwise cascade; no direct contact by default; counselling before testing"
   },
   {
    "id": "CDC-CASCADE",
    "title": "US Centers for Disease Control and Prevention. About Cascade Testing",
    "url": "https://www.cdc.gov/cascade-testing/about/index.html",
    "accessed": "2026-11-24",
    "read": "page text",
    "supports": "closest relatives first; testing moves outward by who carries the change; only the side of the family that carries it"
   }
  ],
  "reviewed_by": "",
  "reviewed_on": ""
 },
 {
  "id": "cystic-fibrosis",
  "code": "C-03",
  "status": "live",
  "version": "1.0.0",
  "names": {
   "ar": "التليف الكيسي",
   "en": "Cystic fibrosis"
  },
  "gene": "CFTR",
  "inheritance": "AR",
  "proband_statuses": [
   "carrier",
   "affected"
  ],
  "penetrance": {
   "en": "Two disease-causing CFTR variants: affected (cystic fibrosis). One variant: carrier, typically asymptomatic.",
   "ar": "متغيّران مسبّبان في جين CFTR: إصابة (التليف الكيسي). متغيّر واحد: حامل للصفة، بلا أعراض في العادة."
  },
  "de_novo_note": {
   "en": "The engine assumes the variant was inherited. De novo CFTR variants are left for the clinical reviewer.",
   "ar": "يفترض المحرّك أن المتغيّر موروث. حالات المتغيّر الجديد في CFTR تُترك للمراجع السريري."
  },
  "in_premarital_screening": false,
  "min_age_to_invite": 18,
  "min_age_note": {
   "en": "Team default, pending clinical review: under-18s are not invited directly; they are referred through the guardian and clinician. An affected child's own siblings are handled by the treating doctor, not by an awareness message.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: من هم دون 18 لا يُدعون مباشرة، بل يُحالون عبر وليّ الأمر والطبيب. وإخوة الطفل المصاب يتولّاهم الطبيب المعالج مباشرة، لا رسالة توعية."
  },
  "cascade_cutoff": 0.25,
  "cutoff_note": {
   "en": "Team default, pending clinical review: first- and second-degree relatives of a carrier, as for the other recessive conditions.",
   "ar": "قيمة افتراضية من الفريق بانتظار المراجعة السريرية: أقارب الدرجتين الأولى والثانية لحامل الصفة، كما في الحالات المتنحية الأخرى."
  },
  "confirmatory_test": {
   "en": "Sweat test and CFTR variant testing. Relatives: targeted test for the family's known variant. Partner of a carrier: full CFTR sequencing, because Saudi variants are diverse.",
   "ar": "فحص العرق واختبار متغيّرات جين CFTR. للأقارب: اختبار موجّه للمتغيّر المعروف في العائلة. ولشريك حامل الصفة: تحليل كامل لجين CFTR لأن المتغيّرات لدى الأسر السعودية متنوعة."
  },
  "counselling_required": true,
  "assume_unaffected_male_ancestors": false,
  "sources": [
   {
    "id": "BANJAR-2020",
    "title": "Banjar HH, Tuleimat L, et al. Genotype patterns for mutations of the cystic fibrosis transmembrane conductance regulator gene: a retrospective descriptive study from Saudi Arabia. Ann Saudi Med. 2020",
    "url": "https://doaj.org/article/ac4e4133f780402dac452f6baba1b67c",
    "accessed": "2026-11-27",
    "read": "abstract",
    "supports": "high allelic heterogeneity in Saudi CF; ten common variants detect about 80%; high homozygosity"
   },
   {
    "id": "KELABI-2026",
    "title": "Kelabi HM, Alharbi FJ, et al. Newborn Screening for Cystic Fibrosis and Its Incidence at a Tertiary Care Center in Saudi Arabia: A Retrospective Study. Cureus. 2026;18(8):e114630",
    "url": "https://doi.org/10.7759/cureus.114630",
    "accessed": "2026-11-27",
    "read": "abstract (PubMed)",
    "supports": "IRT-IRT newborn screening at a single Riyadh centre; confirmation by sweat conductivity and CFTR testing; incidence 1:3,429; homozygous variants incl. I1234V; national strategy still to be developed"
   },
   {
    "id": "ALMAGHAMSI-2023",
    "title": "Almaghamsi T, et al. Identification of CFTR variants: a retrospective study on the western and southern regions of Saudi Arabia. Saudi Med J. 2023;44(10):987-994",
    "url": "https://smj.org.sa/content/44/10/987",
    "accessed": "2026-11-27",
    "read": "abstract",
    "supports": "26 CFTR variants in 69 patients in western and southern Saudi Arabia"
   },
   {
    "id": "MOH-HMP-FAQ",
    "title": "Ministry of Health (Saudi Arabia). Healthy Marriage FAQs: tests included in the Healthy Marriage Program",
    "url": "https://www.moh.gov.sa/en/Support/FAQ/FAQ-Healthy-Marriage/Pages/faq01.aspx",
    "accessed": "2026-11-24",
    "read": "page text",
    "supports": "in_premarital_screening = false (CF is not in the premarital panel)"
   }
  ],
  "reviewed_by": "",
  "reviewed_on": ""
 }
];
