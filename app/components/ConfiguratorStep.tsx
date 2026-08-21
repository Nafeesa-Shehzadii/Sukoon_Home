import type {ConfiguratorStep as StepType} from '~/lib/configurator-types';

export function ConfiguratorStep({
  step,
  selectedOptionId,
  onSelect,
  disabledOptions,
  currencyCode,
}: {
  step: StepType;
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
  disabledOptions: Map<string, string>;
  currencyCode: string;
}) {
  return (
    <div role="tabpanel" aria-label={step.name}>
      {step.description && (
        <p
          style={{
            fontSize: '0.875rem',
            color: 'var(--color-warm-gray)',
            marginBottom: '1.5rem',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {step.description}
        </p>
      )}

      {step.displayStyle === 'grid' && (
        <OptionGrid
          options={step.options}
          selectedId={selectedOptionId}
          onSelect={onSelect}
          disabledOptions={disabledOptions}
          currencyCode={currencyCode}
        />
      )}
      {step.displayStyle === 'list' && (
        <OptionList
          options={step.options}
          selectedId={selectedOptionId}
          onSelect={onSelect}
          disabledOptions={disabledOptions}
          currencyCode={currencyCode}
        />
      )}
      {step.displayStyle === 'swatches' && (
        <OptionSwatches
          options={step.options}
          selectedId={selectedOptionId}
          onSelect={onSelect}
          disabledOptions={disabledOptions}
          currencyCode={currencyCode}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grid layout — cards with images
// ---------------------------------------------------------------------------

function OptionGrid({
  options,
  selectedId,
  onSelect,
  disabledOptions,
  currencyCode,
}: {
  options: StepType['options'];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabledOptions: Map<string, string>;
  currencyCode: string;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: '1rem',
      }}
    >
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        const isDisabled = disabledOptions.has(option.id);
        const disabledMessage = disabledOptions.get(option.id);

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => !isDisabled && onSelect(option.id)}
            disabled={isDisabled}
            title={isDisabled ? disabledMessage : undefined}
            style={{
              padding: 0,
              border: `2px solid ${
                isSelected
                  ? 'var(--color-charcoal)'
                  : 'var(--color-border)'
              }`,
              borderRadius: '8px',
              background: isDisabled ? 'var(--color-cream-dark)' : 'var(--color-white)',
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.5 : 1,
              overflow: 'hidden',
              textAlign: 'left',
              transition: 'border-color 0.2s, box-shadow 0.2s',
              boxShadow: isSelected ? '0 0 0 1px var(--color-charcoal)' : 'none',
            }}
          >
            {option.imageUrl && (
              <img
                src={option.imageUrl}
                alt={option.imageAlt || option.name}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '120px',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            )}
            <div style={{padding: '0.75rem'}}>
              <span
                className="font-serif"
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: 'var(--color-charcoal)',
                  marginBottom: '0.25rem',
                }}
              >
                {option.name}
              </span>
              {option.description && (
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    color: 'var(--color-warm-gray)',
                    marginBottom: '0.375rem',
                    lineHeight: 1.4,
                  }}
                >
                  {option.description}
                </span>
              )}
              {option.priceModifier !== 0 && (
                <PriceModifierBadge
                  modifier={option.priceModifier}
                  type={option.priceModifierType}
                  currencyCode={currencyCode}
                />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// List layout — detailed rows
// ---------------------------------------------------------------------------

function OptionList({
  options,
  selectedId,
  onSelect,
  disabledOptions,
  currencyCode,
}: {
  options: StepType['options'];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabledOptions: Map<string, string>;
  currencyCode: string;
}) {
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        const isDisabled = disabledOptions.has(option.id);

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => !isDisabled && onSelect(option.id)}
            disabled={isDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem',
              border: `2px solid ${
                isSelected ? 'var(--color-charcoal)' : 'var(--color-border)'
              }`,
              borderRadius: '8px',
              background: isDisabled ? 'var(--color-cream-dark)' : 'var(--color-white)',
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.5 : 1,
              textAlign: 'left',
              transition: 'border-color 0.2s',
            }}
          >
            {option.imageUrl && (
              <img
                src={option.imageUrl}
                alt={option.imageAlt || option.name}
                loading="lazy"
                style={{
                  width: '64px',
                  height: '64px',
                  objectFit: 'cover',
                  borderRadius: '6px',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{flex: 1}}>
              <span
                className="font-serif"
                style={{
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  color: 'var(--color-charcoal)',
                }}
              >
                {option.name}
              </span>
              {option.description && (
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    color: 'var(--color-warm-gray)',
                    marginTop: '0.25rem',
                    lineHeight: 1.4,
                  }}
                >
                  {option.description}
                </span>
              )}
            </div>
            {option.priceModifier !== 0 && (
              <PriceModifierBadge
                modifier={option.priceModifier}
                type={option.priceModifierType}
                currencyCode={currencyCode}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Swatches layout — compact circles
// ---------------------------------------------------------------------------

function OptionSwatches({
  options,
  selectedId,
  onSelect,
  disabledOptions,
  currencyCode,
}: {
  options: StepType['options'];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabledOptions: Map<string, string>;
  currencyCode: string;
}) {
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.75rem'}}>
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        const isDisabled = disabledOptions.has(option.id);

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => !isDisabled && onSelect(option.id)}
            disabled={isDisabled}
            title={`${option.name}${option.priceModifier ? ` (+$${option.priceModifier.toFixed(2)})` : ''}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.5rem',
              border: `2px solid ${
                isSelected ? 'var(--color-charcoal)' : 'transparent'
              }`,
              borderRadius: '8px',
              background: 'none',
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.4 : 1,
              transition: 'border-color 0.2s',
              minWidth: '60px',
            }}
          >
            {option.imageUrl ? (
              <img
                src={option.imageUrl}
                alt={option.imageAlt || option.name}
                loading="lazy"
                style={{
                  width: '48px',
                  height: '48px',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  border: '2px solid var(--color-border)',
                }}
              />
            ) : (
              <span
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: 'var(--color-cream-dark)',
                  border: `2px solid ${isSelected ? 'var(--color-charcoal)' : 'var(--color-border)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--color-charcoal)',
                }}
              >
                {option.name.charAt(0)}
              </span>
            )}
            <span
              style={{
                fontSize: '0.6875rem',
                color: isSelected ? 'var(--color-charcoal)' : 'var(--color-warm-gray)',
                fontWeight: isSelected ? 500 : 400,
                textAlign: 'center',
              }}
            >
              {option.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Price modifier badge
// ---------------------------------------------------------------------------

function PriceModifierBadge({
  modifier,
  type,
  currencyCode,
}: {
  modifier: number;
  type: 'add' | 'multiply';
  currencyCode: string;
}) {
  const symbol = currencyCode === 'USD' ? '$' : currencyCode;
  const label =
    type === 'add'
      ? `+${symbol}${modifier.toFixed(2)}`
      : `x${modifier.toFixed(2)}`;

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.125rem 0.5rem',
        fontSize: '0.6875rem',
        fontWeight: 500,
        color: 'var(--color-accent)',
        background: 'var(--color-cream)',
        borderRadius: '999px',
        border: '1px solid var(--color-border)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {label}
    </span>
  );
}
