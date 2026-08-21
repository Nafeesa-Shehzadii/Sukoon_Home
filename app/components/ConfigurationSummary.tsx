import type {ConfiguratorTemplate, ConfiguratorSelections} from '~/lib/configurator-types';
import {calculateTotalPrice} from '~/lib/configurator-utils';

export function ConfigurationSummary({
  template,
  selections,
  basePrice,
  currencyCode,
  onEditStep,
}: {
  template: ConfiguratorTemplate;
  selections: ConfiguratorSelections;
  basePrice: number;
  currencyCode: string;
  onEditStep: (stepIndex: number) => void;
}) {
  const totalPrice = calculateTotalPrice(basePrice, selections, template.steps);
  const symbol = currencyCode === 'USD' ? '$' : currencyCode;

  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '1rem 1.25rem',
          background: 'var(--color-cream)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <h3
          className="font-serif"
          style={{
            margin: 0,
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--color-charcoal)',
          }}
        >
          Your Configuration
        </h3>
      </div>

      {/* Selections */}
      <div style={{padding: '1rem 1.25rem'}}>
        {template.steps.map((step, stepIndex) => {
          const selectedOptionId = selections[step.id];
          const option = step.options.find((o) => o.id === selectedOptionId);

          if (!option && step.stepType === 'optional') return null;

          return (
            <div
              key={step.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.625rem 0',
                borderBottom:
                  stepIndex < template.steps.length - 1
                    ? '1px solid var(--color-border)'
                    : 'none',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: 'var(--color-warm-gray)',
                    marginBottom: '0.125rem',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {step.name}
                </span>
                <span
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: option
                      ? 'var(--color-charcoal)'
                      : 'var(--color-warm-gray)',
                  }}
                >
                  {option ? option.name : 'Not selected'}
                </span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                {option && option.priceModifier !== 0 && (
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      color: 'var(--color-accent)',
                    }}
                  >
                    {option.priceModifierType === 'add' ? '+' : 'x'}
                    {symbol}
                    {option.priceModifier.toFixed(2)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onEditStep(stepIndex)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-accent)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    textDecoration: 'underline',
                    padding: 0,
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Edit
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 1.25rem',
          background: 'var(--color-cream)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <span
          className="font-serif"
          style={{
            fontSize: '0.9375rem',
            fontWeight: 600,
            color: 'var(--color-charcoal)',
          }}
        >
          Total
        </span>
        <span
          className="font-serif"
          style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--color-charcoal)',
          }}
        >
          {symbol}
          {totalPrice.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
