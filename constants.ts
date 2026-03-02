import { SequencingType, AnalysisOption, Variant } from './types';

export const SEQUENCING_TYPES = [
  { id: SequencingType.WES, icon: 'Dna', desc: 'Coding regions only. High depth.' },
  { id: SequencingType.WGS, icon: 'Globe', desc: 'Entire genome. Structural variants.' },
  { id: SequencingType.RNA_SEQ, icon: 'Activity', desc: 'Gene expression & fusions.' },
  { id: SequencingType.TARGETED, icon: 'Target', desc: 'Specific gene panels.' },
  { id: SequencingType.CHIP_SEQ, icon: 'Filter', desc: 'Protein-DNA interactions.' },
  { id: SequencingType.ATAC_SEQ, icon: 'Zap', desc: 'Chromatin accessibility.' },
];

export const ANALYSIS_OPTIONS: AnalysisOption[] = [
  { id: 'germline', name: 'Germline Variant Analysis', category: 'Variant', compatibleWith: [SequencingType.WES, SequencingType.WGS, SequencingType.TARGETED], estimatedTime: '45m' },
  { id: 'somatic', name: 'Somatic Variant Analysis', category: 'Variant', compatibleWith: [SequencingType.WES, SequencingType.WGS, SequencingType.TARGETED], estimatedTime: '1h' },
  { id: 'cnv', name: 'CNV Detection', category: 'Structural', compatibleWith: [SequencingType.WES, SequencingType.WGS], estimatedTime: '30m' },
  { id: 'deg', name: 'Differential Expression', category: 'Expression', compatibleWith: [SequencingType.RNA_SEQ], estimatedTime: '20m' },
  { id: 'fusion', name: 'Gene Fusion Detection', category: 'Structural', compatibleWith: [SequencingType.RNA_SEQ], estimatedTime: '40m' },
  { id: 'pathway', name: 'Pathway Enrichment', category: 'Functional', compatibleWith: [SequencingType.RNA_SEQ], estimatedTime: '15m' },
];

export const MOCK_VARIANTS: Variant[] = [
  { 
    id: 'rs80357906', gene: 'BRCA1', hgvs: 'c.181T>G', type: 'SNV', consequence: 'Missense', significance: 'Pathogenic', popFreq: 0.0001, cadd: 35.2, chrom: '17', pos: 41196312,
    pdbId: '4IGK',
    therapies: [
      { name: 'Olaparib', type: 'FDA Approved', mechanism: 'PARP Inhibitor', references: ['https://pubmed.ncbi.nlm.nih.gov/25366685/'] },
      { name: 'Talazoparib', type: 'FDA Approved', mechanism: 'PARP Inhibitor', references: ['https://pubmed.ncbi.nlm.nih.gov/30110579/'] }
    ],
    clinicalTrials: [
      { id: 'NCT04655610', title: 'Study of Olaparib in Early Stage HER2-negative Breast Cancer', phase: 'Phase 3', status: 'Recruiting', url: 'https://clinicaltrials.gov/study/NCT04655610' },
      { id: 'NCT04837209', title: 'Talazoparib in Advanced Breast Cancer Patients with gBRCA Mutations', phase: 'Phase 4', status: 'Active, not recruiting', url: 'https://clinicaltrials.gov/study/NCT04837209' }
    ],
    publications: [
      { id: '25366685', title: 'Olaparib in patients with metastatic cancer...', authors: 'Kaufman B et al.', journal: 'J Clin Oncol', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/25366685/' },
      { id: '28606277', title: 'Olaparib for Metastatic Breast Cancer in Patients with a Germline BRCA Mutation', authors: 'Robson M et al.', journal: 'N Engl J Med', year: 2017, url: 'https://pubmed.ncbi.nlm.nih.gov/28606277/' }
    ]
  },
  { 
    id: 'rs28934578', gene: 'TP53', hgvs: 'c.524G>A', type: 'SNV', consequence: 'Missense', significance: 'Pathogenic', popFreq: 0.00005, cadd: 32.1, chrom: '17', pos: 7577120,
    pdbId: '1TUP',
    therapies: [
      { name: 'Adavosertib', type: 'Clinical Trial', mechanism: 'WEE1 Inhibitor', references: ['https://clinicaltrials.gov/ct2/show/NCT02448329'] }
    ],
    clinicalTrials: [
      { id: 'NCT02448329', title: 'Adavosertib with Chemotherapy in TP53 Mutated Ovarian Cancer', phase: 'Phase 2', status: 'Completed', url: 'https://clinicaltrials.gov/study/NCT02448329' },
      { id: 'NCT03386929', title: 'TP53-Targeted Therapy in Myelodysplastic Syndromes', phase: 'Phase 1', status: 'Recruiting', url: 'https://clinicaltrials.gov/study/NCT03386929' }
    ],
    publications: [
      { id: '31575736', title: 'Targeting TP53 mutations in cancer', authors: 'Duffy MJ et al.', journal: 'Cancer Treat Rev', year: 2020, url: 'https://pubmed.ncbi.nlm.nih.gov/31575736/' }
    ]
  },
  { 
    id: 'rs6094707', gene: 'LDLR', hgvs: 'c.858C>A', type: 'SNV', consequence: 'Nonsense', significance: 'Likely Pathogenic', popFreq: 0.002, cadd: 28.5, chrom: '19', pos: 11200089,
    pdbId: '1N7D',
    therapies: [
      { name: 'Evolocumab', type: 'FDA Approved', mechanism: 'PCSK9 Inhibitor', references: ['https://pubmed.ncbi.nlm.nih.gov/25733619/'] },
      { name: 'Alirocumab', type: 'FDA Approved', mechanism: 'PCSK9 Inhibitor', references: ['https://pubmed.ncbi.nlm.nih.gov/25733617/'] }
    ],
    clinicalTrials: [],
    publications: [
      { id: '25733619', title: 'Efficacy and Safety of Evolocumab in Reducing Lipids and Cardiovascular Events', authors: 'Sabatine MS et al.', journal: 'N Engl J Med', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/25733619/' }
    ]
  },
  { 
    id: 'rs123456', gene: 'MYBPC3', hgvs: 'c.1504C>T', type: 'SNV', consequence: 'Missense', significance: 'VUS', popFreq: 0.01, cadd: 15.4, chrom: '11', pos: 47348922, pdbId: '5KKS',
    publications: [
       { id: '28678255', title: 'MYBPC3 variants in hypertrophic cardiomyopathy', authors: 'Helms AS et al.', journal: 'Circ Res', year: 2020, url: 'https://pubmed.ncbi.nlm.nih.gov/28678255/' }
    ]
  },
  { id: 'rs987654', gene: 'KCNH2', hgvs: 'c.2690A>G', type: 'SNV', consequence: 'Missense', significance: 'VUS', popFreq: 0.008, cadd: 12.1, chrom: '7', pos: 150647890, pdbId: '5VA1' },
  { 
    id: 'rs112233', gene: 'MLH1', hgvs: 'c.350C>T', type: 'SNV', consequence: 'Missense', significance: 'Pathogenic', popFreq: 0.0002, cadd: 34.0, chrom: '3', pos: 37050322,
    pdbId: '4P0E',
    therapies: [
      { name: 'Pembrolizumab', type: 'FDA Approved', mechanism: 'PD-1 Inhibitor (MSI-H)', references: ['https://pubmed.ncbi.nlm.nih.gov/26028255/'] }
    ],
    clinicalTrials: [
      { id: 'NCT02054806', title: 'Pembrolizumab in Tumors with Mismatch Repair Deficiency', phase: 'Phase 2', status: 'Completed', url: 'https://clinicaltrials.gov/study/NCT02054806' }
    ],
    publications: [
      { id: '26028255', title: 'PD-1 Blockade in Tumors with Mismatch-Repair Deficiency', authors: 'Le DT et al.', journal: 'N Engl J Med', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/26028255/' }
    ]
  },
  { 
    id: 'rs445566', gene: 'CFTR', hgvs: 'c.1521_1523delCTT', type: 'Indel', consequence: 'Inframe Deletion', significance: 'Pathogenic', popFreq: 0.009, cadd: 25.0, chrom: '7', pos: 117199646,
    pdbId: '5UAK',
    therapies: [
      { name: 'Ivacaftor', type: 'FDA Approved', mechanism: 'CFTR Potentiator', references: ['https://pubmed.ncbi.nlm.nih.gov/22047557/'] },
      { name: 'Lumacaftor', type: 'FDA Approved', mechanism: 'CFTR Corrector', references: ['https://pubmed.ncbi.nlm.nih.gov/25981758/'] }
    ],
    clinicalTrials: [
       { id: 'NCT01807923', title: 'Study of Lumacaftor in Combination With Ivacaftor in Cystic Fibrosis', phase: 'Phase 3', status: 'Completed', url: 'https://clinicaltrials.gov/study/NCT01807923' }
    ],
    publications: [
      { id: '25981758', title: 'Lumacaftor–Ivacaftor in Patients with Cystic Fibrosis Homozygous for Phe508del CFTR', authors: 'Wainwright CE et al.', journal: 'N Engl J Med', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/25981758/' }
    ]
  },
];

export const MOCK_VCF_PREVIEW = [
  { CHROM: '1', POS: 12345, ID: '.', REF: 'G', ALT: 'A', QUAL: 99, FILTER: 'PASS', INFO: 'DP=34;AF=0.5' },
  { CHROM: '1', POS: 24567, ID: 'rs123', REF: 'C', ALT: 'T', QUAL: 99, FILTER: 'PASS', INFO: 'DP=40;AF=0.9' },
  { CHROM: '2', POS: 98765, ID: '.', REF: 'A', ALT: 'AT', QUAL: 85, FILTER: 'q30', INFO: 'DP=12;AF=0.2' },
  { CHROM: '3', POS: 11223, ID: '.', REF: 'T', ALT: 'G', QUAL: 99, FILTER: 'PASS', INFO: 'DP=50;AF=0.4' },
  { CHROM: '7', POS: 44556, ID: 'rs456', REF: 'G', ALT: 'C', QUAL: 90, FILTER: 'PASS', INFO: 'DP=28;AF=0.1' },
];