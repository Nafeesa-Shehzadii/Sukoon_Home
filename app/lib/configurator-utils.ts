import type {
  ConfiguratorTemplate,
  ConfiguratorStep,
  ConfiguratorOption,
  ConfiguratorSelections,
  IncompatibilityRule,
} from './configurator-types';

// ---------------------------------------------------------------------------
// Parse raw Storefront API response into typed ConfiguratorTemplate
// ---------------------------------------------------------------------------

export function parseConfiguratorMetaobject(
  raw: Record<string, unknown>,
): ConfiguratorTemplate | null {
  if (!raw) return null;

  const getField = (obj: Record<string, unknown>, key: string): string => {
    // Aliased fields come back as `_key: { value: "..." }`
    const aliased = obj[`_${key}`] as { value?: string } | undefined;
    if (aliased?.value !== undefined) return aliased.value;
    // Fallback: direct key access
    const direct = obj[key] as { value?: string } | undefined;
    return direct?.value ?? '';
  };

  const stepsField = raw['_steps'] as {
    references?: { nodes: Record<string, unknown>[] };
  } | undefined;
  const stepNodes = stepsField?.references?.nodes ?? [];

  const steps: ConfiguratorStep[] = stepNodes.map((s) => {
    const optionsField = s['_options'] as {
      references?: { nodes: Record<string, unknown>[] };
    } | undefined;
    const optionNodes = optionsField?.references?.nodes ?? [];

    const options: ConfiguratorOption[] = optionNodes.map((o) => {
      const imageField = o['_image'] as {
        reference?: { image?: { url: string; altText: string | null } };
      } | undefined;

      return {
        id: o.id as string,
        handle: o.handle as string,
        name: getField(o, 'name'),
        description: getField(o, 'description'),
        imageUrl: imageField?.reference?.image?.url ?? null,
        imageAlt: imageField?.reference?.image?.altText ?? null,
        priceModifier: parseFloat(getField(o, 'price_modifier') || '0'),
        priceModifierType: (getField(o, 'price_modifier_type') || 'add') as 'add' | 'multiply',
        sortOrder: parseInt(getField(o, 'sort_order') || '0', 10),
      };
    });

    return {
      id: s.id as string,
      handle: s.handle as string,
      name: getField(s, 'name'),
      description: getField(s, 'description'),
      stepType: (getField(s, 'step_type') || 'required') as 'required' | 'optional',
      displayStyle: (getField(s, 'display_style') || 'grid') as 'grid' | 'list' | 'swatches',
      sortOrder: parseInt(getField(s, 'sort_order') || '0', 10),
      options: options.sort((a, b) => a.sortOrder - b.sortOrder),
    };
  });

  let rules: IncompatibilityRule[] = [];
  try {
    const rulesStr = getField(raw, 'incompatible_rules');
    if (rulesStr) rules = JSON.parse(rulesStr) as IncompatibilityRule[];
  } catch {
    // invalid JSON
  }

  return {
    id: raw.id as string,
    name: getField(raw, 'name'),
    description: getField(raw, 'description'),
    steps: steps.sort((a, b) => a.sortOrder - b.sortOrder),
    rules,
    status: (getField(raw, 'status') || 'draft') as 'active' | 'draft',
  };
}

// ---------------------------------------------------------------------------
// Price calculation
// ---------------------------------------------------------------------------

export function calculateTotalPrice(
  basePrice: number,
  selections: ConfiguratorSelections,
  steps: ConfiguratorStep[],
): number {
  let total = basePrice;

  for (const step of steps) {
    const selectedOptionId = selections[step.id];
    if (!selectedOptionId) continue;

    const option = step.options.find((o) => o.id === selectedOptionId);
    if (!option) continue;

    if (option.priceModifierType === 'add') {
      total += option.priceModifier;
    } else if (option.priceModifierType === 'multiply') {
      total *= option.priceModifier;
    }
  }

  return Math.max(0, total);
}

// ---------------------------------------------------------------------------
// Rule evaluation
// ---------------------------------------------------------------------------

export interface RuleViolation {
  optionId: string;
  message: string;
}

export function evaluateRules(
  rules: IncompatibilityRule[],
  selections: ConfiguratorSelections,
  steps: ConfiguratorStep[],
): Map<string, string> {
  // Returns a map of optionId → disabled message
  const disabled = new Map<string, string>();

  for (const rule of rules) {
    if (rule.type === 'incompatible' && rule.conditions.length >= 2) {
      // For each condition pair: if one is selected, disable the other
      for (let i = 0; i < rule.conditions.length; i++) {
        const condition = rule.conditions[i];
        const step = steps.find((s) => s.handle === condition.stepHandle);
        if (!step) continue;

        const option = step.options.find((o) => o.handle === condition.optionHandle);
        if (!option) continue;

        // Check if any OTHER condition in this rule is currently selected
        const otherConditionsMet = rule.conditions.some((c, j) => {
          if (j === i) return false;
          const otherStep = steps.find((s) => s.handle === c.stepHandle);
          if (!otherStep) return false;
          const otherOption = otherStep.options.find((o) => o.handle === c.optionHandle);
          if (!otherOption) return false;
          return selections[otherStep.id] === otherOption.id;
        });

        if (otherConditionsMet) {
          disabled.set(option.id, rule.message);
        }
      }
    }
  }

  return disabled;
}

// ---------------------------------------------------------------------------
// Cart attribute builder
// ---------------------------------------------------------------------------

export function buildCartAttributes(
  template: ConfiguratorTemplate,
  selections: ConfiguratorSelections,
): Array<{ key: string; value: string }> {
  const attributes: Array<{ key: string; value: string }> = [
    { key: '_configurator_template', value: template.name },
  ];

  // Compact data for internal tracking
  const compactData: Record<string, string> = {};

  for (const step of template.steps) {
    const selectedOptionId = selections[step.id];
    if (!selectedOptionId) continue;

    const option = step.options.find((o) => o.id === selectedOptionId);
    if (!option) continue;

    // Human-readable attributes (visible in cart/checkout)
    attributes.push({ key: step.name, value: option.name });

    // Compact data
    compactData[step.handle] = option.handle;
  }

  // Hidden compact JSON for internal processing
  attributes.push({
    key: '_configurator_data',
    value: JSON.stringify(compactData),
  });

  return attributes;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateConfiguration(
  template: ConfiguratorTemplate,
  selections: ConfiguratorSelections,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const step of template.steps) {
    if (step.stepType === 'required' && !selections[step.id]) {
      errors.push(`Please select an option for "${step.name}"`);
    }
  }

  return { valid: errors.length === 0, errors };
}
