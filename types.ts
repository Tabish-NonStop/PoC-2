export type Page = 'dashboard' | 'wizard' | 'results' | 'library';

export enum SequencingType {
  WES = 'Whole Exome Sequencing',
  WGS = 'Whole Genome Sequencing',
  RNA_SEQ = 'RNA-seq',
  TARGETED = 'Targeted Panel',
  CHIP_SEQ = 'ChIP-seq',
  ATAC_SEQ = 'ATAC-seq'
}

export interface AnalysisOption {
  id: string;
  name: string;
  category: string;
  compatibleWith: SequencingType[];
  estimatedTime: string;
}

export interface Therapy {
  name: string;
  type: 'FDA Approved' | 'Off-label' | 'Clinical Trial';
  mechanism: string;
  references: string[];
}

export interface Publication {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  url: string;
}

export interface ClinicalTrial {
  id: string;
  title: string;
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'N/A';
  status: 'Recruiting' | 'Active, not recruiting' | 'Completed' | 'Enrolling by invitation';
  url: string;
}

export interface Variant {
  id: string;
  gene: string;
  hgvs: string;
  type: 'SNV' | 'Indel';
  consequence: string;
  significance: 'Pathogenic' | 'Likely Pathogenic' | 'VUS' | 'Benign' | 'Likely Benign';
  popFreq: number;
  cadd: number;
  chrom: string;
  pos: number;
  pdbId?: string;
  therapies?: Therapy[];
  publications?: Publication[];
  clinicalTrials?: ClinicalTrial[];
}

export interface WizardState {
  step: number;
  sequencingType: SequencingType | null;
  selectedAnalysisTypes: string[];
  parameters: Record<string, any>;
  file: File | null;
  aiInsights: string | null;
  clinicalAnalyses: string[];
  reportConfig: Record<string, boolean>;
  isProcessing: boolean;
  progress: number;
  logs: string[];
}

export interface AiSummary {
  keyFindings: string;
  clinicalActions: string[];
  riskAssessment: string;
  pharmacogenomics: string;
}