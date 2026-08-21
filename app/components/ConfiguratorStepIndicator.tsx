import type {ConfiguratorStep} from '~/lib/configurator-types';

export function ConfiguratorStepIndicator({
  steps,
  currentIndex,
  selections,
  onStepClick,
}: {
  steps: ConfiguratorStep[];
  currentIndex: number;
  selections: Record<string, string>;
  onStepClick: (index: number) => void;
}) {
  return (
    <nav aria-label="Configurator steps" className="configurator-steps-nav">
      <ol
        role="tablist"
        style={{
          display: 'flex',
          gap: '0.25rem',
          listStyle: 'none',
          padding: 0,
          margin: '0 0 2rem',
        }}
      >
        {steps.map((step, index) => {
          const isCompleted = !!selections[step.id];
          const isCurrent = index === currentIndex;
          const isClickable = index < currentIndex || isCompleted;

          return (
            <li
              key={step.id}
              role="tab"
              aria-selected={isCurrent}
              aria-current={isCurrent ? 'step' : undefined}
              style={{flex: 1}}
            >
              <button
                type="button"
                onClick={() => isClickable && onStepClick(index)}
                disabled={!isClickable && !isCurrent}
                style={{
                  width: '100%',
                  padding: '0.75rem 0.5rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: `3px solid ${
                    isCurrent
                      ? 'var(--color-charcoal)'
                      : isCompleted
                        ? 'var(--color-accent)'
                        : 'var(--color-border)'
                  }`,
                  cursor: isClickable || isCurrent ? 'pointer' : 'default',
                  opacity: isClickable || isCurrent ? 1 : 0.4,
                  transition: 'border-color 0.2s, opacity 0.2s',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.625rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: 'var(--color-warm-gray)',
                    marginBottom: '0.25rem',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Step {index + 1}
                  {step.stepType === 'optional' && ' (optional)'}
                </span>
                <span
                  className="font-serif"
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    fontWeight: isCurrent ? 600 : 400,
                    color: isCurrent
                      ? 'var(--color-charcoal)'
                      : 'var(--color-warm-gray)',
                  }}
                >
                  {step.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
