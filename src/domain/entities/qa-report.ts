export type QaGateStatus = "pass" | "warn" | "fail";

export interface LighthouseCategoryScores {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

export interface CoreWebVitalsMetrics {
  fcpMs: number;
  lcpMs: number;
  tbtMs: number;
  cls: number;
  speedIndexMs: number;
  totalByteWeightKb: number;
}

export interface LighthouseProfileResult {
  preset: "desktop" | "mobile";
  url: string;
  scores: LighthouseCategoryScores;
  thresholds: LighthouseCategoryScores;
  vitals: CoreWebVitalsMetrics;
  passed: boolean;
  htmlArtifactName: string;
  jsonArtifactName: string;
}

export interface WcagViewportResult {
  viewport: "desktop" | "mobile";
  width: number;
  height: number;
  route: string;
  passesCount: number;
  violationsCount: number;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  overflowX: number;
  consoleErrors: number;
  smallTouchTargets: number;
  brokenImages: number;
  violations: Array<{
    id: string;
    impact: string;
    description: string;
    nodesCount: number;
  }>;
  passed: boolean;
}

export interface Iso25010AuditItem {
  id: string;
  isoCharacteristic:
    | "Adecuación Funcional"
    | "Eficiencia de Desempeño"
    | "Usabilidad y Accesibilidad"
    | "Seguridad"
    | "Mantenibilidad"
    | "Compatibilidad y Portabilidad";
  title: string;
  standard: string;
  tool: string;
  command: string;
  whatWasMeasured: string;
  howItWasMeasured: string;
  threshold: string;
  measuredValue: string;
  status: QaGateStatus;
}

export interface SecurityAuditSummary {
  gitleaksStatus: QaGateStatus;
  gitleaksFindings: number;
  npmAuditStatus: QaGateStatus;
  vulnerabilities: {
    critical: number;
    high: number;
    moderate: number;
    low: number;
    total: number;
  };
  newHighOrCritical: number;
  securityHeadersChecked: string[];
}

export interface UnitAndGuardrailsSummary {
  totalTestFiles: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  copyGuardrailsPassed: boolean;
  cleanArchitecturePassed: boolean;
  lintErrors: number;
  lintWarnings: number;
  typecheckErrors: number;
}

export interface QaAuditReport {
  schemaVersion: "1.0";
  project: {
    name: string;
    company: string;
    repository: string;
  };
  run: {
    generatedAt: string;
    commitSha: string;
    shortSha: string;
    branch: string;
    workflowRunId: string | null;
    workflowRunUrl: string | null;
    artifactsUrl: string | null;
    environment: "github-actions" | "local";
  };
  summary: {
    overallStatus: QaGateStatus;
    corporateScore: number;
    passedGates: number;
    totalGates: number;
    deployEligible: boolean;
  };
  lighthouse: {
    desktop: LighthouseProfileResult;
    mobile: LighthouseProfileResult;
  };
  wcagAndE2e: {
    standard: "WCAG 2.1 AA";
    totalChecksPassed: number;
    totalCriticalOrSeriousViolations: number;
    e2eFlowsVerified: string[];
    viewports: WcagViewportResult[];
  };
  security: SecurityAuditSummary;
  codeQuality: UnitAndGuardrailsSummary;
  iso25010Matrix: Iso25010AuditItem[];
  downloadableArtifacts: Array<{
    name: string;
    description: string;
    format: string;
    githubUrl: string | null;
  }>;
}
