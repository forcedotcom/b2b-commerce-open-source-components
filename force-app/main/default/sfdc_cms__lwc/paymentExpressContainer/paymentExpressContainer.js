import { LightningElement, api, wire, track } from 'lwc';
import { createPaymentIntent, getPaymentMethodSet } from 'experience/paymentApi';
import { labels as defaultLabels } from './labels';
import { FieldType } from 'site/paymentExpressButtons';
import { ExpressMode } from 'site/paymentShared';
import { deepClone } from './utils';
const PAYMENT_METHOD_SET_RESPONSE_CODES = {
  NOT_FOUND: 'Not Found',
  UNAUTHORIZED: 'Unauthorized'
};
export { labels } from './labels';
export default class PaymentExpressContainer extends LightningElement {
  static renderMode = 'light';
  @api
  labels = defaultLabels;
  @api
  paymentRedirectReturnUrl;
  @api
  amount;
  @api
  currency;
  @api
  paymentMethodSetId;
  @api
  useManualCapture;
  @api
  sourceObjectId;
  @api
  emailAddressRequired;
  @api
  phoneNumberRequired;
  @api
  shippingAddressRequired;
  @api
  shippingUpdates;
  @api
  selectedPaymentMethod = '';
  @api
  deferredIncurrence;
  @api
  paymentInitiationSource;
  @api
  entryMode;
  @api
  maximumButtonCount = undefined;
  @api
  expressMode = ExpressMode.DEFAULT;
  @api
  buttonShape;
  @api
  sectionLabel;
  get _sectionLabel() {
    let label = this.labels.defaultExpressButtonsTitle;
    if (this.sectionLabel && this.sectionLabel.length > 0) {
      label = this.sectionLabel;
    }
    return label;
  }
  @api
  buttonSize;
  @api
  applepayColor;
  @api
  googlepayColor;
  @api
  paypalColor;
  @api
  venmoColor;
  @api
  applepayLabel;
  @api
  googlepayLabel;
  @api
  paypalLabel;
  @api
  venmoLabel;
  showEmptyState = true;
  emptyStateTitle = '';
  showExpressMethods = false;
  @track
  paymentMethodSetLoaded = false;
  createPaymentIntent = this.onCreatePaymentIntent.bind(this);
  paymentMethodSet;
  _handleButtonsAvailable = event => this.handleButtonsAvailable(event);
  connectedCallback() {
    if (typeof window !== 'undefined') {
      this.addEventListener('buttonsavailability', this._handleButtonsAvailable);
    }
  }
  disconnectedCallback() {
    if (typeof window !== 'undefined') {
      this.removeEventListener('buttonsavailability', this._handleButtonsAvailable);
    }
  }
  @wire(getPaymentMethodSet, {
    developerName: '$paymentMethodSetId'
  })
  updatePaymentMethodSet(result) {
    if (result.error) {
      this.showEmptyState = true;
      this.paymentMethodSetLoaded = false;
      this.paymentMethodSet = undefined;
      this.showExpressMethods = false;
      if (result.error.message === PAYMENT_METHOD_SET_RESPONSE_CODES.UNAUTHORIZED) {
        this.emptyStateTitle = this.labels.salesforcePaymentsNotLicensedTitle;
      } else if (result.error.message === PAYMENT_METHOD_SET_RESPONSE_CODES.NOT_FOUND) {
        this.emptyStateTitle = this.labels.missingPaymentMethodSetKeyTitle;
      } else {
        this.emptyStateTitle = this.labels.defaultComponentErrorTitle;
      }
    } else {
      this.showEmptyState = false;
      this.paymentMethodSet = result.data;
      this.paymentMethodSetLoaded = true;
    }
  }
  getGatewayIdFromPaymentMethod(selectedPaymentMethod) {
    const accountId = this.paymentMethodSet?.paymentMethods.find(paymentMethod => paymentMethod.paymentMethodType === selectedPaymentMethod)?.accountId;
    return this.paymentMethodSet?.paymentMethodSetAccounts?.find(account => account.accountId === accountId)?.gatewayId;
  }
  async onCreatePaymentIntent(selectedPaymentMethodType, paymentData = {}) {
    const amount = this.amount;
    const currency = this.currency?.toLowerCase();
    const fieldTypeMatch = FieldType.get(selectedPaymentMethodType) ?? selectedPaymentMethodType;
    const gatewayId = this.getGatewayIdFromPaymentMethod(fieldTypeMatch);
    const paymentMethodType = fieldTypeMatch === 'applepay' || fieldTypeMatch === 'googlepay' ? 'card' : selectedPaymentMethodType;
    const shouldApplyDomainValidations = selectedPaymentMethodType === 'paypal' || selectedPaymentMethodType === 'venmo' ? false : true;
    const request = {
      amount,
      currencyIsoCode: currency,
      sourceObjectIds: [this.sourceObjectId],
      paymentInitiationSource: deepClone(this.paymentInitiationSource),
      entryMode: this.entryMode,
      paymentGatewayId: gatewayId,
      paymentMethodType: paymentMethodType,
      useManualCapture: this.useManualCapture,
      isExpress: true,
      isShippingApplicable: this.shippingAddressRequired,
      paymentData: paymentData,
      applyDomainValidations: shouldApplyDomainValidations,
      ...this.getDeferredIncurrenceForPaymentIntent()
    };
    return createPaymentIntent(request);
  }
  getDeferredIncurrenceForPaymentIntent() {
    if (this.deferredIncurrence != null) {
      return {
        deferredIncurrence: this.deferredIncurrence
      };
    }
    return undefined;
  }
  get showBorderAndLabel() {
    if (this.expressMode === ExpressMode.MINICART) {
      return false;
    }
    return true;
  }
  get expressBlockClass() {
    if (!this.showExpressMethods) {
      return 'express-block';
    }
    return this.showBorderAndLabel ? 'text-block slds-p-top_xx-small slds-p-bottom_small dxp-text-heading-medium' : 'slds-p-top_medium dxp-text-heading-medium';
  }
  get sectionLabelClass() {
    return this.showExpressMethods ? 'heading section-label' : 'label-block section-label';
  }
  handleButtonsAvailable(_eventDetails) {
    if (_eventDetails.detail.availableButtons.length > 0) {
      this.showExpressMethods = true;
      const availableBtns = _eventDetails.detail.availableButtons.map(paymentType => FieldType.get(paymentType) ?? paymentType);
      const expressBtnAvailable = new CustomEvent('paymentbuttonsavailable', {
        bubbles: true,
        composed: true,
        detail: {
          paymentMethodsAvailable: availableBtns
        }
      });
      this.dispatchEvent(expressBtnAvailable);
    }
  }
}