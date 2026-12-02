import basePath from '@salesforce/community/basePath';
const SF_PAYMENTS_ASSETS_PATH = `${basePath}/sfsites/assets/payments`;
const SF_PAYMENTS_LATEST_VERSION = 'v8';
function resolveVersion(version) {
  return !version || 'latest' === version ? SF_PAYMENTS_LATEST_VERSION : version;
}
export function getSdkUrl(version) {
  return `${SF_PAYMENTS_ASSETS_PATH}/${resolveVersion(version)}/sfp.js`;
}
function getMetadataUrl(version) {
  const metadataVersion = resolveVersion(version).split(/\./)[0];
  return `${SF_PAYMENTS_ASSETS_PATH}/metadata/${metadataVersion}.json`;
}
export function calculateFontSize(style, property) {
  const value = style.getPropertyValue(property);
  let relativeValue;
  if (!value) {
    return '';
  } else if (value.endsWith('px')) {
    return value;
  } else if (value.endsWith('rem')) {
    relativeValue = Number(value.substring(0, value.length - 3));
  } else if (value.endsWith('em')) {
    relativeValue = Number(value.substring(0, value.length - 2));
  } else {
    relativeValue = Number(value);
  }
  return 13.0 * relativeValue / 0.8125 + 'px';
}
function buildCGXTheme(var_, calculateFontSize_) {
  const brand = var_('--dxp-g-brand', '#1C1C1C');
  const brand1 = var_('--dxp-g-brand-1', '#0176d3');
  const brandContrast1 = var_('--dxp-g-brand-contrast', '#FFF');
  const colorTextWeak = var_('--com-c-text-color-weak', '#7C7E81');
  const destructive = var_('--dxp-g-destructive', '#c23934');
  const formElementLabelColor = var_('--dxp-s-form-element-label-color', colorTextWeak);
  const formElementRadiusBorder = var_('--sds-c-input-radius-border', var_('--dxp-s-form-element-radius-border', '4px'));
  const formElementWidthBorder = var_('--sds-c-input-radius-border', var_('--dxp-s-form-element-width-border', '1px'));
  const neutral = var_('--dxp-g-neutral', '#ecebea');
  const neutral3 = var_('--dxp-g-neutral-3', '#76716b');
  const root = var_('--dxp-g-root', '#FFF');
  const rootContrast = var_('--dxp-g-root-contrast', '#1C1C1C');
  const formElementColor = var_('--sds-c-input-text-color', var_('--dxp-s-form-element-text-color', rootContrast));
  const formElementColorBackground = var_('--sds-c-input-color-background', var_('--dxp-s-form-element-color-background', root));
  const formElementColorBorder = var_('--com-c-input-border-color', '#707275');
  const formElementFocusColorBackground = var_('--sds-c-input-color-background-focus', var_('--dxp-s-form-element-color-background-active', formElementColorBackground));
  const formElementInvalidBorder = var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + destructive;
  return {
    type: 'cgx',
    mode: 'light',
    fonts: [{
      linkHref: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900'
    }],
    designTokens: {
      'font-family': var_('--dxp-s-body-font-family', 'Poppins'),
      'font-size-2': '12px',
      'font-size-3': '13px',
      'font-size-4': '14px',
      'font-size-5': '16px',
      'font-size-6': '18px',
      'font-weight-regular': var_('--dxp-s-body-font-weight', '400'),
      'font-weight-bold': var_('--dxp-c-strong-text-weight', '700'),
      'line-height-text': var_('--dxp-s-body-line-height', '1.28'),
      'color-text-default': var_('--dxp-s-body-text-color', rootContrast),
      'color-text-error': destructive,
      'color-text-placeholder': var_('--dxp-c-placeholder-text-color', neutral3),
      'color-text-tooltip': var_('--slds-c-tooltip-text-color', var_('--sds-c-tooltip-text-color', var_('--dxp-g-info-contrast', var_('--slds-g-color-neutral-base-100', '#ffffff')))),
      'color-text-weak': colorTextWeak,
      'color-background': root,
      'color-brand': brand,
      'color-text-brand-primary': brandContrast1,
      'color-background-error': destructive,
      'color-text-inverse': brandContrast1,
      'color-background-success': var_('--dxp-g-success', '#4bca81'),
      'color-background-tooltip': var_('--slds-c-tooltip-color-background', var_('--sds-c-tooltip-color-background', var_('--dxp-g-info', var_('--slds-g-color-brand-base-20', '#16325c')))),
      'color-background-warning': var_('--dxp-g-warning', '#ffb75d'),
      'color-text-icon-default': var_('--sds-c-icon-color-foreground-default', var_('--dxp-g-neutral-3', var_('--slds-g-color-neutral-base-50', '#76716b'))),
      'color-background-row-hover': var_('--dxp-s-dropdown-color-background-hover', '#D9DFE7'),
      'color-border-input': formElementColorBorder,
      'palette-neutral-75': var_('--dxp-g-neutral-1', var_('--slds-g-color-neutral-base-75', '#d9d7d5')),
      'palette-neutral-95': var_('--dxp-g-neutral', var_('--slds-g-color-neutral-base-95', '#ecebea')),
      'border-radius-medium': formElementRadiusBorder,
      'border-radius-small': formElementRadiusBorder,
      'spacing-large': var_('--dxp-g-spacing-large', '1.5rem'),
      'spacing-medium': var_('--dxp-g-spacing-medium', '1rem'),
      'spacing-small': var_('--dxp-g-spacing-small', '0.75rem'),
      'spacing-x-large': var_('--dxp-g-spacing-xlarge', '2rem'),
      'spacing-x-small': var_('--dxp-g-spacing-xsmall', '0.5rem'),
      'spacing-xx-small': var_('--dxp-g-spacing-xxsmall', '0.25rem'),
      'spacing-xxx-small': var_('--dxp-g-spacing-xxxsmall', '0.125rem')
    },
    rules: {
      formLabel: {
        color: formElementLabelColor,
        'font-size': '14px',
        'font-weight': '400',
        margin: '0',
        padding: '0',
        transition: 'ease all .2s'
      },
      input: {
        'background-color': formElementColorBackground,
        border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + formElementColorBorder,
        'border-radius': '4px',
        'box-shadow': 'none',
        color: formElementColor,
        'font-size': calculateFontSize_('--dxp-c-input-text-font-size', calculateFontSize_('--dxp-s-form-element-text-font-size', calculateFontSize_('--dxp-s-body-font-size', '14px'))),
        height: '56px',
        'line-height': '1.875rem',
        padding: '0 12px',
        transition: 'border .1s linear,background-color .1s linear',
        focus: {
          'background-color': formElementFocusColorBackground,
          border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + var_('--com-c-input-active-border-color', '#177eab'),
          'box-shadow': 'none',
          color: var_('--sds-c-input-text-color-focus', var_('--dxp-s-form-element-text-color-focus', var_('--dxp-s-form-element-text-color', rootContrast))),
          outline: '0'
        },
        invalid: {
          'background-color': formElementColorBackground,
          border: formElementInvalidBorder,
          'box-shadow': destructive + ' 0 0 0 1px inset',
          color: formElementColor,
          focus: {
            'background-color': formElementFocusColorBackground,
            border: formElementInvalidBorder
          }
        }
      },
      checkbox: {
        'background-color': formElementColorBackground,
        border: var_('--dxp-c-checkbox-width-border', formElementWidthBorder) + ' solid ' + var_('--sds-c-checkbox-color-border', formElementColorBorder),
        'border-radius': var_('--sds-c-checkbox-radius-border', formElementRadiusBorder),
        transition: 'border .1s linear,background-color .1s linear',
        focus: {
          border: var_('--dxp-c-checkbox-width-border', formElementWidthBorder) + ' solid ' + var_('--slds-c-checkbox-color-border-focus', var_('--sds-c-checkbox-color-border-focus', var_('--dxp-s-form-checkbox-color-border-checked', var_('--dxp-s-form-element-color-border-focus', brand)))),
          'box-shadow': var_('--slds-c-checkbox-shadow-focus', '0 0 3px ' + var_('--dxp-g-brand-1', var_('--sds-c-checkbox-shadow-focus', brand1))),
          outline: '1px solid ' + var_('--slds-g-color-brand-base-80', '#aacbff')
        }
      },
      checkboxLabel: {
        color: formElementLabelColor,
        'font-size': calculateFontSize_('--dxp-s-form-element-label-font-size', '') || calculateFontSize_('--dxp-s-body-font-size', '14px'),
        padding: '0 0 0 8px'
      },
      button: {
        'background-color': var_('--com-c-button-outline-brand-color-background', root),
        border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--sds-c-button-outline-brand-color-border', var_('--dxp-s-button-color', brand)),
        'border-radius': var_('--sds-c-button-radius-border', var_('--dxp-s-button-radius-border', '.25em')),
        'box-shadow': var_('--slds-c-button-shadow', var_('--sds-c-button-shadow', 'none')),
        color: var_('--sds-c-button-text-color', var_('--dxp-s-button-color', brand1)),
        'font-family': var_('--dxp-s-button-font-family', 'Poppins'),
        'font-size': calculateFontSize_('--dxp-s-button-font-size', '14px'),
        'font-weight': var_('--dxp-s-button-font-weight', '600'),
        'line-height': var_('--dxp-s-button-line-height', '2'),
        padding: var_('--slds-c-button-spacing-block-start', var_('--sds-c-button-spacing-block-start', '0')) + ' ' + var_('--dxp-s-button-padding', '1em') + ' ' + var_('--slds-c-button-spacing-block-end', var_('--sds-c-button-spacing-block-end', '0')) + ' ' + var_('--dxp-s-button-padding', '1em'),
        transition: var_('--dxp-c-button-outline-brand-transition', 'border 0.15s linear'),
        focus: {
          'background-color': var_('--com-c-button-secondary-color-background-active', var_('--com-c-button-color-background-active', var_('--dxp-g-root-1', '#ebebeb'))),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--com-c-button-secondary-color-border-active', var_('--com-c-button-color-border-active', var_('--dxp-s-button-color-active', brand1))),
          'box-shadow': var_('--sds-c-button-shadow-focus', '0 0 3px ' + var_('--dxp-s-button-color-focus', brand1)),
          color: var_('--com-c-button-secondary-color-active', var_('--com-c-button-color-active', var_('--dxp-s-button-color-active', brand1))),
          outline: '0'
        },
        hover: {
          'background-color': var_('--com-c-button-secondary-color-background-active', var_('--com-c-button-color-background-active', var_('--dxp-g-root-1', '#ebebeb'))),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--com-c-button-secondary-color-border-active', var_('--com-c-button-color-border-active', var_('--dxp-s-button-color-active', brand1))),
          color: var_('--com-c-button-secondary-color-active', var_('--com-c-button-color-active', var_('--dxp-s-button-color-active', brand1))),
          'text-decoration': var_('--dxp-s-button-text-decoration-hover', 'none')
        },
        active: {
          'background-color': var_('--com-c-button-secondary-color-background-active', var_('--com-c-button-color-background-active', var_('--dxp-g-root-1', '#ebebeb'))),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--com-c-button-secondary-color-border-active', var_('--com-c-button-color-border-active', var_('--dxp-s-button-color-active', brand1))),
          color: var_('--com-c-button-secondary-color-active', var_('--com-c-button-color-active', var_('--dxp-s-button-color-active', brand1)))
        }
      },
      picklist: {
        'background-color': var_('--dxp-s-dropdown-color-background', root),
        border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + formElementColorBorder,
        'border-radius': formElementRadiusBorder,
        color: formElementColor,
        transition: 'border .1s linear,background-color .1s linear'
      },
      picklistOption: {
        'background-color': var_('--dxp-s-dropdown-color-background', root),
        border: 'none',
        color: var_('--dxp-s-dropdown-text-color', rootContrast),
        padding: var_('--slds-c-input-spacing-horizontal-start', var_('--sds-c-input-spacing-horizontal-start', '.75rem')) + ' ' + var_('--slds-c-input-spacing-horizontal-end', var_('--sds-c-input-spacing-horizontal-end', '1rem')),
        hover: {
          'background-color': var_('--dxp-s-dropdown-color-background-hover', neutral),
          'text-decoration': 'none'
        }
      },
      error: {
        color: destructive,
        'font-size': calculateFontSize_('--dxp-s-body-small-font-size', '12px'),
        margin: '0.125rem 0 0 0'
      },
      card: {
        border: var_('--com-c-checkout-section-accordion-separators-summary-border-width', '1px') + ' ' + var_('---com-c-checkout-section-accordion-separators-summary-border-style', 'solid') + ' ' + var_('--com-c-checkout-section-accordion-separators-summary-border-color', '#707275'),
        'border-radius': var_('--com-c-checkout-section-accordion-separators-summary-border-radius', '0.25rem'),
        padding: var_('--dxp-g-spacing-large', '1.5rem'),
        margin: var_('--dxp-g-spacing-medium', '1rem') + ' 0 0 0'
      }
    }
  };
}
function buildSLDSTheme(var_, calculateFontSize_) {
  const brand = var_('--dxp-g-brand', '#005fb2');
  const brandContrast1 = var_('--dxp-g-brand-contrast-1', '#ffffff');
  const destructive = var_('--dxp-g-destructive', '#c23934');
  const formElementLabelColor = var_('--dxp-s-form-element-label-color', var_('--dxp-g-root-contrast', '#1a1b1e'));
  const formElementRadiusBorder = var_('--dxp-s-form-element-radius-border', '4px');
  const formElementWidthBorder = var_('--dxp-s-form-element-width-border', '1px');
  const formLabelFontSize = calculateFontSize_('--dxp-s-form-element-label-font-size', calculateFontSize_('--dxp-s-body-font-size', '13px'));
  const neutral = var_('--dxp-g-neutral', '#ecebea');
  const neutral3 = var_('--dxp-g-neutral-3', '#76716b');
  const root = var_('--dxp-g-root', '#ffffff');
  const rootContrast = var_('--dxp-g-root-contrast', '#1a1b1e');
  const formElementColorBackground = var_('--dxp-s-form-element-color-background', root);
  const formElementColorBorder = var_('--dxp-s-form-element-color-border', neutral3);
  return {
    type: 'slds',
    mode: 'light',
    designTokens: {
      'font-family': var_('--dxp-g-body-font-family', 'Salesforce Sans'),
      'font-size-2': '12px',
      'font-size-3': '13px',
      'font-size-4': '14px',
      'font-size-5': '16px',
      'font-size-6': '18px',
      'font-weight-regular': var_('--dxp-s-body-font-weight', '400'),
      'font-weight-bold': var_('--dxp-c-strong-text-weight', '700'),
      'line-height-text': var_('--dxp-s-body-line-height', '1.5'),
      'color-text-default': var_('--dxp-s-body-text-color', rootContrast),
      'color-text-error': destructive,
      'color-text-placeholder': var_('--dxp-c-placeholder-text-color', neutral3),
      'color-text-tooltip': var_('--slds-c-tooltip-text-color', var_('--sds-c-tooltip-text-color', var_('--dxp-g-info-contrast', var_('--slds-g-color-neutral-base-100', '#fff')))),
      'color-text-weak': neutral3,
      'color-background': root,
      'color-brand': brand,
      'color-text-brand-primary': brandContrast1,
      'color-background-error': destructive,
      'color-text-inverse': brandContrast1,
      'color-background-success': var_('--dxp-g-success', '#4bca81'),
      'color-background-tooltip': var_('--slds-c-tooltip-color-background', var_('--sds-c-tooltip-color-background', var_('--dxp-g-info', var_('--slds-g-color-brand-base-20', '#032d60')))),
      'color-background-warning': var_('--dxp-g-warning', '#ffb75d'),
      'color-text-icon-default': var_('--sds-c-icon-color-foreground-default', var_('--dxp-g-neutral-3', var_('--slds-g-color-neutral-base-50', '#747474'))),
      'color-background-row-hover': var_('--dxp-s-dropdown-color-background-hover', neutral3),
      'color-border-input': neutral3,
      'palette-neutral-75': var_('--dxp-g-neutral-1', var_('--slds-g-color-neutral-base-75', '#d9d7d5')),
      'palette-neutral-95': var_('--dxp-g-neutral', var_('--slds-g-color-neutral-base-95', '#f3f3f3')),
      'border-radius-medium': formElementRadiusBorder,
      'border-radius-small': formElementRadiusBorder,
      'spacing-large': var_('--dxp-g-spacing-large', '1.5rem'),
      'spacing-medium': var_('--dxp-g-spacing-medium', '1rem'),
      'spacing-small': var_('--dxp-g-spacing-small', '0.75rem'),
      'spacing-x-large': var_('--dxp-g-spacing-xlarge', '2rem'),
      'spacing-x-small': var_('--dxp-g-spacing-xsmall', '0.5rem'),
      'spacing-xx-small': var_('--dxp-g-spacing-xxsmall', '0.25rem'),
      'spacing-xxx-small': var_('--dxp-g-spacing-xxxsmall', '0.125rem')
    },
    rules: {
      formLabel: {
        color: formElementLabelColor,
        'font-size': formLabelFontSize,
        margin: '0 0 0.125rem 0',
        padding: '0 .5rem 0 0'
      },
      input: {
        'background-color': formElementColorBackground,
        border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + formElementColorBorder,
        'border-radius': formElementRadiusBorder,
        'box-shadow': var_('--slds-c-input-shadow', var_('--sds-c-input-shadow', 'none')),
        color: var_('--dxp-s-form-element-text-color', rootContrast),
        'line-height': '1.875rem',
        padding: '0 ' + var_('--slds-c-input-spacing-horizontal-start', var_('--sds-c-input-spacing-horizontal-start', '12px')) + ' 0 ' + var_('--slds-c-input-spacing-horizontal-start', var_('--sds-c-input-spacing-horizontal-start', '12px')),
        transition: 'border .1s linear,background-color .1s linear',
        focus: {
          'background-color': var_('--dxp-s-form-element-color-background-active', formElementColorBackground),
          border: var_('--dxp-c-input-width-border', var_('--dxp-s-form-element-width-border', '1px')) + ' solid ' + var_('--sds-c-input-color-border-focus', var_('--dxp-s-form-element-color-border-focus', brand)),
          'box-shadow': var_('--slds-c-input-shadow-focus', '0 0 3px ' + var_('--dxp-g-brand-1', var_('--sds-c-input-shadow-focus', '#004989'))),
          color: var_('--sds-c-input-text-color-focus', var_('--dxp-s-form-element-text-color-focus', var_('--dxp-s-form-element-text-color', rootContrast))),
          outline: '0'
        },
        invalid: {
          'background-color': formElementColorBackground,
          border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + destructive,
          'box-shadow': destructive + ' 0 0 0 1px inset',
          color: var_('--dxp-s-form-element-text-color', rootContrast),
          focus: {
            border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + destructive,
            'box-shadow': destructive + ' 0 0 0 1px inset'
          }
        }
      },
      checkbox: {
        'background-color': formElementColorBackground,
        border: var_('--dxp-c-checkbox-width-border', formElementWidthBorder) + ' solid ' + var_('--sds-c-checkbox-color-border', formElementColorBorder),
        'border-radius': var_('--sds-c-checkbox-radius-border', formElementRadiusBorder),
        'box-shadow': var_('--slds-c-checkbox-shadow', var_('--sds-c-checkbox-shadow', 'none')),
        transition: 'border .1s linear,background-color .1s linear'
      },
      checkboxLabel: {
        color: formElementLabelColor,
        'font-size': formLabelFontSize
      },
      button: {
        'background-color': var_('--sds-c-button-neutral-color-background', root),
        border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--sds-c-button-neutral-color-border', var_('--dxp-g-neutral-1', '#aeaeae')),
        'border-radius': var_('--sds-c-button-radius-border', var_('--dxp-s-button-radius-border', '.25em')),
        'box-shadow': var_('--slds-c-button-shadow', var_('--sds-c-button-shadow', 'none')),
        color: var_('--sds-c-button-text-color', var_('--dxp-s-button-color', var_('--dxp-g-brand-1', '#0176d3'))),
        'font-family': var_('--dxp-s-button-font-family', 'Salesforce Sans'),
        'font-size': calculateFontSize_('--dxp-s-button-font-size', '16px'),
        'font-weight': var_('--dxp-s-button-font-weight', '400'),
        'line-height': var_('--dxp-s-button-line-height', '2'),
        padding: '0 ' + var_('--dxp-s-button-padding', '1em') + ' 0 ' + var_('--dxp-s-button-padding', '1em'),
        focus: {
          'background-color': var_('--sds-c-button-neutral-color-background-hover', var_('--dxp-g-root-1', '#f3f3f3')),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--sds-c-button-neutral-color-border-hover', var_('--dxp-g-neutral-2', '#aeaeae')),
          'box-shadow': var_('--sds-c-button-shadow-focus', '0 0 3px ' + var_('--dxp-s-button-color-focus', var_('--dxp-g-brand-1', '#0176d3'))),
          color: var_('--sds-c-button-text-color-hover', var_('--dxp-s-button-color-hover', var_('--dxp-g-brand-1', '#014486'))),
          outline: '0'
        },
        hover: {
          'background-color': var_('--sds-c-button-neutral-color-background-hover', var_('--dxp-g-root-1', '#f3f3f3')),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--sds-c-button-neutral-color-border-hover', var_('--dxp-g-neutral-2', '#aeaeae')),
          color: var_('--sds-c-button-text-color-hover', var_('--dxp-s-button-color-hover', var_('--dxp-g-brand-1', '#014486')))
        },
        active: {
          'background-color': var_('--sds-c-button-neutral-color-background-active', var_('--dxp-g-root-1', '#e5e5e5')),
          border: var_('--slds-c-button-sizing-border', var_('--sds-c-button-sizing-border', '1px')) + ' solid ' + var_('--sds-c-button-neutral-color-border-active', var_('--dxp-g-neutral-2', '#aeaeae')),
          color: var_('--sds-c-button-text-color-active', var_('--dxp-s-button-color-active', var_('--dxp-g-brand-1', '#014486')))
        }
      },
      picklist: {
        'background-color': var_('--dxp-s-dropdown-color-background', root),
        border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + var_('--dxp-s-dropdown-color-border', neutral),
        'border-radius': formElementRadiusBorder,
        color: var_('--dxp-s-dropdown-text-color', rootContrast),
        transition: 'border .1s linear,background-color .1s linear'
      },
      picklistOption: {
        'background-color': var_('--dxp-s-dropdown-color-background', root),
        border: var_('--dxp-c-input-width-border', formElementWidthBorder) + ' solid ' + var_('--dxp-s-dropdown-color-border', neutral),
        color: var_('--dxp-s-dropdown-text-color', rootContrast),
        padding: '.5rem .75rem',
        hover: {
          'background-color': var_('--dxp-s-dropdown-color-background-hover', neutral),
          'text-decoration': 'none'
        }
      },
      error: {
        color: destructive,
        'font-size': calculateFontSize_('--dxp-s-body-small-font-size', '12px'),
        margin: '0.125rem 0 0 0'
      }
    }
  };
}
export function buildTheme(container) {
  const style = globalThis.getComputedStyle?.(container);
  const themeVersion = Number(style.getPropertyValue('--com-c-theme-version') || '1');
  const var_ = (property, fallback) => {
    const value = style.getPropertyValue(property);
    return value || fallback;
  };
  const calculateFontSize_ = (property, fallback) => {
    const value = calculateFontSize(style, property);
    return value || fallback;
  };
  if (themeVersion > 1) {
    return buildCGXTheme(var_, calculateFontSize_);
  }
  return buildSLDSTheme(var_, calculateFontSize_);
}
export function filterUnsupportedPaymentMethods(unsupportedPaymentMethods, paymentMethodSet, enableExpress) {
  let filteredPaymentMethods = paymentMethodSet?.paymentMethods;
  if (unsupportedPaymentMethods.length > 0) {
    filteredPaymentMethods = filteredPaymentMethods?.filter(paymentMethod => !unsupportedPaymentMethods.includes(paymentMethod.paymentMethodType));
  }
  if (enableExpress) {
    if (filteredPaymentMethods && filteredPaymentMethods.length > 0) {
      filteredPaymentMethods = filteredPaymentMethods?.filter(paymentMethod => !paymentMethod.paymentModes.includes('Express'));
    }
  }
  if (paymentMethodSet && filteredPaymentMethods) {
    const paymentMethodSetCopy = {
      ...paymentMethodSet
    };
    paymentMethodSetCopy.paymentMethods = filteredPaymentMethods;
    paymentMethodSet = paymentMethodSetCopy;
  }
  return paymentMethodSet;
}
export function loadMetadata(version) {
  return fetch(getMetadataUrl(version), {
    method: 'GET',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json'
    }
  }).then(response => response.json());
}
export function createSavedPaymentMethodComparator(defaultPaymentMethodType) {
  return (item1, item2) => {
    if (item1.isDefault && item2.isDefault) {
      return 0;
    }
    if (item1.isDefault) {
      return -1;
    }
    if (item2.isDefault) {
      return 1;
    }
    const item1Type = item1.type ?? '';
    const item2Type = item2.type ?? '';
    if (item1Type === item2Type) {
      return 0;
    }
    if (item1Type === defaultPaymentMethodType) {
      return -1;
    }
    if (item2Type === defaultPaymentMethodType) {
      return 1;
    }
    return item1Type < item2Type ? -1 : 1;
  };
}
export function getIconPath(iconName) {
  return `${SF_PAYMENTS_ASSETS_PATH}/icons/${iconName}.svg`;
}