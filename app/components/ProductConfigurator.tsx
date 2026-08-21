import {useState, useMemo, useCallback, useEffect, useRef} from 'react';
import type {
  ConfiguratorTemplate,
  ConfiguratorSelections,
} from '~/lib/configurator-types';
import {
  calculateTotalPrice,
  evaluateRules,
  buildCartAttributes,
  validateConfiguration,
} from '~/lib/configurator-utils';
import {ConfiguratorStepIndicator} from './ConfiguratorStepIndicator';
import {ConfiguratorStep} from './ConfiguratorStep';
import {ConfigurationSummary} from './ConfigurationSummary';
import {AddToCartButton} from './AddToCartButton';

export function ProductConfigurator({
  template,
  basePrice,
  currencyCode,
  selectedVariant,
}: {
  template: ConfiguratorTemplate;
  basePrice: number;
  currencyCode: string;
  selectedVariant: {
    id: string;
    availableForSale: boolean;
    price: {amount: string; currencyCode: string};
  };
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selections, setSelections] = useState<ConfiguratorSelections>({});
  const [showSummary, setShowSummary] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('left');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const stepContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const currentStep = template.steps[currentStepIndex];
  const isLastStep = currentStepIndex === template.steps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  // Calculate running total
  const totalPrice = useMemo(
    () => calculateTotalPrice(basePrice, selections, template.steps),
    [basePrice, selections, template.steps],
  );

  // Evaluate rules for disabled options
  const disabledOptions = useMemo(
    () => evaluateRules(template.rules, selections, template.steps),
    [template.rules, selections, template.steps],
  );

  // Check if current step has a selection (for Next button)
  const currentStepHasSelection = currentStep
    ? !!selections[currentStep.id]
    : false;
  const currentStepIsOptional = currentStep?.stepType === 'optional';
  const canProceed = currentStepHasSelection || currentStepIsOptional;

  // Validation for add-to-cart
  const validation = useMemo(
    () => validateConfiguration(template, selections),
    [template, selections],
  );

  const animateTransition = useCallback(
    (direction: 'left' | 'right', callback: () => void) => {
      setSlideDirection(direction);
      setIsTransitioning(true);
      // Allow CSS transition to play, then update content
      requestAnimationFrame(() => {
        callback();
        // Reset transition after content swap
        setTimeout(() => setIsTransitioning(false), 50);
      });
    },
    [],
  );

  const handleSelect = useCallback(
    (optionId: string) => {
      if (!currentStep) return;
      setSelections((prev) => ({...prev, [currentStep.id]: optionId}));
    },
    [currentStep],
  );

  const handleNext = useCallback(() => {
    if (isLastStep) {
      animateTransition('left', () => setShowSummary(true));
    } else {
      animateTransition('left', () =>
        setCurrentStepIndex((i) => i + 1),
      );
    }
  }, [isLastStep, animateTransition]);

  const handleBack = useCallback(() => {
    if (showSummary) {
      animateTransition('right', () => setShowSummary(false));
    } else if (!isFirstStep) {
      animateTransition('right', () =>
        setCurrentStepIndex((i) => i - 1),
      );
    }
  }, [showSummary, isFirstStep, animateTransition]);

  const handleEditStep = useCallback(
    (stepIndex: number) => {
      const direction = stepIndex < currentStepIndex ? 'right' : 'left';
      animateTransition(direction, () => {
        setShowSummary(false);
        setCurrentStepIndex(stepIndex);
      });
    },
    [currentStepIndex, animateTransition],
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && canProceed) handleNext();
      if (e.key === 'ArrowLeft' && !isFirstStep) handleBack();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canProceed, isFirstStep, handleNext, handleBack]);

  // Touch swipe for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      touchStartX.current = null;
      // Require at least 50px swipe
      if (Math.abs(diff) < 50) return;
      if (diff > 0 && canProceed) handleNext(); // swipe left → next
      if (diff < 0 && !isFirstStep) handleBack(); // swipe right → back
    },
    [canProceed, isFirstStep, handleNext, handleBack],
  );

  const cartAttributes = useMemo(
    () => buildCartAttributes(template, selections),
    [template, selections],
  );

  const symbol = currencyCode === 'USD' ? '$' : currencyCode;

  return (
    <div
      style={{marginTop: '1.5rem'}}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      ref={stepContainerRef}
    >
      {/* Step indicator */}
      <ConfiguratorStepIndicator
        steps={template.steps}
        currentIndex={showSummary ? template.steps.length : currentStepIndex}
        selections={selections}
        onStepClick={handleEditStep}
      />

      {/* Current step or summary — with slide transition */}
      <div
        style={{
          transition: isTransitioning ? 'none' : 'opacity 0.25s ease, transform 0.25s ease',
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning
            ? `translateX(${slideDirection === 'left' ? '-20px' : '20px'})`
            : 'translateX(0)',
        }}
      >
      {showSummary ? (
        <div>
          <ConfigurationSummary
            template={template}
            selections={selections}
            basePrice={basePrice}
            currencyCode={currencyCode}
            onEditStep={handleEditStep}
          />

          {/* Add to Cart */}
          <div style={{marginTop: '1.5rem'}}>
            {!validation.valid && (
              <div
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.75rem 1rem',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '6px',
                }}
              >
                {validation.errors.map((err) => (
                  <p
                    key={err}
                    style={{
                      margin: 0,
                      fontSize: '0.8125rem',
                      color: '#dc2626',
                    }}
                  >
                    {err}
                  </p>
                ))}
              </div>
            )}

            <AddToCartButton
              disabled={
                !selectedVariant.availableForSale || !validation.valid
              }
              lines={[
                {
                  merchandiseId: selectedVariant.id,
                  quantity: 1,
                  selectedVariant,
                  attributes: cartAttributes,
                },
              ]}
            >
              {!selectedVariant.availableForSale
                ? 'Sold Out'
                : `Add to Cart — ${symbol}${totalPrice.toFixed(2)}`}
            </AddToCartButton>
          </div>
        </div>
      ) : currentStep && (
        <div>
          {/* Step title */}
          <h3
            className="font-serif"
            style={{
              margin: '0 0 0.5rem',
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--color-charcoal)',
            }}
          >
            {currentStep.name}
          </h3>

          {/* Options */}
          <ConfiguratorStep
            step={currentStep}
            selectedOptionId={selections[currentStep.id] || null}
            onSelect={handleSelect}
            disabledOptions={disabledOptions}
            currencyCode={currencyCode}
          />

          {/* Running price */}
          <div
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem 1rem',
              background: 'var(--color-cream)',
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: '0.8125rem',
                color: 'var(--color-warm-gray)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              Running total
            </span>
            <span
              className="font-serif"
              style={{
                fontSize: '1.125rem',
                fontWeight: 600,
                color: 'var(--color-charcoal)',
              }}
            >
              {symbol}
              {totalPrice.toFixed(2)}
            </span>
          </div>

          {/* Navigation */}
          <div
            style={{
              marginTop: '1.25rem',
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'space-between',
            }}
          >
            <button
              type="button"
              onClick={handleBack}
              disabled={isFirstStep}
              className="btn-secondary"
              style={{
                flex: 1,
                padding: '0.75rem',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
                background: 'var(--color-white)',
                color: isFirstStep
                  ? 'var(--color-warm-light)'
                  : 'var(--color-charcoal)',
                cursor: isFirstStep ? 'default' : 'pointer',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed}
              className="btn-primary"
              style={{
                flex: 2,
                padding: '0.75rem',
                borderRadius: '6px',
                border: 'none',
                background: canProceed
                  ? 'var(--color-charcoal)'
                  : 'var(--color-warm-light)',
                color: 'var(--color-white)',
                cursor: canProceed ? 'pointer' : 'default',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.875rem',
                fontWeight: 500,
                transition: 'background 0.2s',
              }}
            >
              {isLastStep ? 'Review Configuration' : 'Next Step'}
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
