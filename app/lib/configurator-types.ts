export interface ConfiguratorOption {
  id: string;
  handle: string;
  name: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string | null;
  priceModifier: number;
  priceModifierType: 'add' | 'multiply';
  sortOrder: number;
}

export interface ConfiguratorStep {
  id: string;
  handle: string;
  name: string;
  description: string;
  stepType: 'required' | 'optional';
  displayStyle: 'grid' | 'list' | 'swatches';
  sortOrder: number;
  options: ConfiguratorOption[];
}

export interface IncompatibilityRule {
  id: string;
  type: 'incompatible' | 'requires';
  conditions: Array<{ stepHandle: string; optionHandle: string }>;
  message: string;
  requiredStep?: string;
}

export interface ConfiguratorTemplate {
  id: string;
  name: string;
  description: string;
  steps: ConfiguratorStep[];
  rules: IncompatibilityRule[];
  status: 'active' | 'draft';
}

/** stepId → optionId */
export type ConfiguratorSelections = Record<string, string>;
