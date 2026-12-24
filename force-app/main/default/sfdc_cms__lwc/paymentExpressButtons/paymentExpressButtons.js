import { LightningElement, api } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import locale from '@salesforce/i18n/locale';
import { buildTheme, getSdkUrl, loadMetadata } from 'site/paymentUtility';
import { generateManifest } from 'experience/paymentManifestUtility';
const paymentMethodMapping = [['googlepay', 'googlepay'], ['google_pay', 'googlepay'], ['google pay', 'googlepay'], ['applepay', 'applepay'], ['apple_pay', 'applepay'], ['apple pay', 'applepay'], ['paypal', 'paypal'], ['venmo', 'venmo']];
export const FieldType = new Map(paymentMethodMapping);
const MEDIA_QUERY_MOBILE = '(max-width: 48em)';
export default class PaymentExpressButtons extends LightningElement {
  static renderMode = 'light';
  hasRendered = false;
  sfpInitialized = false;
  sfp;
  expressButtons;
  availableButtons;
  selectedPaymentMethodType;
  shippingAddress;
  shippingMethod;
  paymentIntentRespMap;
  hasError = false;
  paymentErrorMessage;
  paymentErrorVariant;
  _isMobile = false;
  @api
  labels;
  @api
  paymentRedirectReturnUrl;
  @api
  useManualCapture;
  @api
  shippingAddressRequired;
  @api
  emailAddressRequired;
  @api
  phoneNumberRequired;
  @api
  maximumButtonCount;
  _shippingChangedSDKCallBack;
  _shippingRateChangedCallBack;
  _shippingUpdates;
  @api
  get shippingUpdates() {
    return this._shippingUpdates;
  }
  set shippingUpdates(value) {
    this._shippingUpdates = value;
    if (this._shippingUpdates) {
      if (this._shippingChangedSDKCallBack) {
        this._shippingChangedSDKCallBack(this._shippingUpdates);
      }
      if (this._shippingRateChangedCallBack) {
        this._shippingRateChangedCallBack(this._shippingUpdates);
      }
    }
  }
  @api
  createIntentCallBack;
  _paymentMethodSet;
  @api
  get paymentMethodSet() {
    return this._paymentMethodSet;
  }
  set paymentMethodSet(value) {
    this._paymentMethodSet = value;
    if (value && this.hasRendered && !this.sfpInitialized) {
      this.sfpInitialized = true;
      this.initializeSfp();
    }
  }
  _amount;
  @api
  get amount() {
    return this._amount;
  }
  set amount(value) {
    if (this._amount !== value) {
      this._amount = value;
      if (value) {
        this.updateSdkAmount(Number(value));
      }
    }
  }
  updateSdkAmount(amount) {
    try {
      Promise.resolve(this.expressButtons?.updateAmount(amount)).catch(e => this.reportAmountUpdateError(e));
    } catch (e) {
      this.reportAmountUpdateError(e);
    }
  }
  reportAmountUpdateError(e) {
    try {
      this.reportErrorsFunction?.({
        code: 'UPDATE_AMOUNT_ERROR',
        type: 'UPDATE_AMOUNT_ERROR',
        message: e instanceof Error ? e.message : String(e)
      });
    } catch {
      // A failing reporter must not cause an unhandled rejection.
    }
  }
  _currency;
  @api
  get currency() {
    return this._currency;
  }
  set currency(value) {
    if (this._currency !== value) {
      this._currency = value;
    }
  }
  @api
  buttonShape;
  @api
  sectionLabel;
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
  _handlePaymentButtonBeforeApprove = event => this.handlePaymentButtonBeforeApprove(event);
  _handlePaymentConfirmed = event => this.handlePaymentConfirmed(event);
  _handlePaymentButtonClick = event => this.handlePaymentButtonClick(event);
  _handlePaymentButtonCancel = event => this.handlePaymentButtonCancel(event);
  _handlePaymentButtonRender = event => this.handleButtonsAvailable(event);
  connectedCallback() {
    if (typeof window !== 'undefined') {
      this.addEventListener('sfppaymentbuttonbeforeapprove', this._handlePaymentButtonBeforeApprove);
      this.addEventListener('sfppaymentbuttonapprove', this._handlePaymentConfirmed);
      this.addEventListener('sfppaymentbuttonclick', this._handlePaymentButtonClick);
      this.addEventListener('sfppaymentbuttoncancel', this._handlePaymentButtonCancel);
      this.addEventListener('sfppaymentcancelled', this._handlePaymentButtonCancel);
      this.addEventListener('sfppaymentmethodsrendered', this._handlePaymentButtonRender);
    }
  }
  disconnectedCallback() {
    if (typeof window !== 'undefined') {
      this.removeEventListener('sfppaymentbuttonbeforeapprove', this._handlePaymentButtonBeforeApprove);
      this.removeEventListener('sfppaymentbuttonapprove', this._handlePaymentConfirmed);
      this.removeEventListener('sfppaymentbuttonclick', this._handlePaymentButtonClick);
      this.removeEventListener('sfppaymentbuttoncancel', this._handlePaymentButtonCancel);
      this.removeEventListener('sfppaymentcancelled', this._handlePaymentButtonCancel);
      this.removeEventListener('sfppaymentmethodsrendered', this._handlePaymentButtonRender);
    }
  }
  renderedCallback() {
    if (typeof window !== 'undefined') {
      const mediaQueryList = globalThis.matchMedia(MEDIA_QUERY_MOBILE);
      this._isMobile = mediaQueryList.matches;
      this.hasRendered = true;
      if (this._paymentMethodSet) {
        if (this.sfpInitialized) {
          return;
        }
        this.sfpInitialized = true;
        this.initializeSfp();
      }
    }
  }
  initializeSfp() {
    this.loadSfp().catch(e => this.reportLoadError(e));
  }
  reportLoadError(e) {
    try {
      this.reportErrorsFunction?.({
        code: 'SCRIPT_LOAD_ERROR',
        type: 'SCRIPT_LOAD_ERROR',
        message: e instanceof Error ? e.message : String(e)
      });
    } catch {
      // A failing reporter must not cause an unhandled rejection.
    }
  }
  async loadSfp() {
    if (typeof window !== 'undefined') {
      if (this.paymentMethodSet) {
        if (!globalThis.SFPayments) {
          await loadScript(this, getSdkUrl(this.paymentMethodSet.sdkVersion));
        }
        const SFPayments = globalThis.SFPayments;
        if (typeof SFPayments !== 'function') {
          throw new Error('Salesforce Payments SDK is unavailable');
        }
        const expressMethods = this.paymentMethodSet?.paymentMethods.find(paymentMethod => paymentMethod.paymentModes.includes('Express'));
        const expressMethodsAvailable = typeof expressMethods !== 'undefined' ? true : false;
        this.sfp = new SFPayments({
          report: err => this.reportErrorsFunction?.(err)
        });
        const el = this.refs?.expressContainer;
        if (el && expressMethodsAvailable) {
          this.initExpress(el).catch(e => this.reportLoadError(e));
        }
      }
    }
  }
  handlePaymentConfirmed(_eventDetails) {
    const amountUpdated = this.selectedPaymentMethodType === 'paypal' || this.selectedPaymentMethodType === 'venmo' ? true : null;
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentapproved', {
        bubbles: true,
        composed: true,
        detail: {
          responseCode: _eventDetails.detail.responseCode,
          data: {
            paymentData: {
              ..._eventDetails.detail.data.paymentData,
              uuid: this.paymentIntentRespMap?.guid,
              intent: _eventDetails.detail.data.intent,
              amountUpdated: amountUpdated
            },
            paymentToken: _eventDetails.detail.data.paymentToken,
            billingDetails: _eventDetails.detail.data.billingDetails,
            shippingDetails: _eventDetails.detail.data.shippingDetails,
            paymentMethodSelected: FieldType.get(this.selectedPaymentMethodType) ?? this.selectedPaymentMethodType
          }
        }
      }));
    }
  }
  createPaymentIntent = (paymentData = {}) => {
    if (this.createIntentCallBack) {
      return this.createIntentCallBack(this.selectedPaymentMethodType, paymentData).then(resp => {
        this.paymentIntentRespMap = resp;
        return this.paymentIntentRespMap.gatewayResponse;
      });
    }
    return Promise.resolve({
      responseCode: 1,
      data: {
        error: 'Payment Confirmation not executed'
      }
    });
  };
  expressButtonClickFunc = paymentMethodType => {
    this._shippingChangedSDKCallBack = null;
    this._shippingRateChangedCallBack = null;
    this.selectedPaymentMethodType = paymentMethodType;
    const expressBtnClickedEvent = new CustomEvent('paymentbuttonclick', {
      bubbles: true,
      composed: true,
      detail: {}
    });
    this.dispatchEvent(expressBtnClickedEvent);
    return {
      shippingRates: [{
        id: '1',
        displayName: this.labels.shippingMethodsMessage,
        amount: 0
      }],
      amount: this.amount
    };
  };
  updatePaymentIntent = (data, updatePaypalOrder) => {
    if (data.shipping_address) {
      const shippingAddress = {
        city: data.shipping_address?.city,
        postal_code: data.shipping_address?.postal_code,
        state: data.shipping_address?.state,
        country: data.shipping_address?.country_code
      };
      const addressChangedEvent = new CustomEvent('paymentshippingaddresschanged', {
        bubbles: true,
        composed: true,
        detail: {
          shippingAddress: shippingAddress
        }
      });
      this.dispatchEvent(addressChangedEvent);
    }
    if (data.selected_shipping_option) {
      const shippingRate = {
        id: data.selected_shipping_option?.id,
        displayName: data.selected_shipping_option?.label
      };
      const rateChangedEvent = new CustomEvent('paymentshippingratechanged', {
        bubbles: true,
        composed: true,
        detail: {
          shippingRate: shippingRate
        }
      });
      this.dispatchEvent(rateChangedEvent);
    }
    if (updatePaypalOrder) {
      this._shippingChangedSDKCallBack = updatePaypalOrder.updateShipping;
    }
  };
  shippingAddressChangeFunc = (shippingAddress, callback) => {
    const addressChangedEvent = new CustomEvent('paymentshippingaddresschanged', {
      bubbles: true,
      composed: true,
      detail: {
        shippingAddress: shippingAddress
      }
    });
    this.dispatchEvent(addressChangedEvent);
    if (callback) {
      this._shippingChangedSDKCallBack = callback.updateShippingAddress;
    }
  };
  shippingRateChangeFunc = (shippingRate, callback) => {
    const rateChangedEvent = new CustomEvent('paymentshippingratechanged', {
      bubbles: true,
      composed: true,
      detail: {
        shippingRate: shippingRate
      }
    });
    this.dispatchEvent(rateChangedEvent);
    if (callback) {
      this._shippingRateChangedCallBack = callback.updateShippingRate;
      this._shippingChangedSDKCallBack = null;
    }
  };
  handleButtonsAvailable(_eventDetails) {
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('buttonsavailability', {
        bubbles: true,
        composed: true,
        detail: {
          availableButtons: _eventDetails.detail.rendered
        }
      }));
      generateManifest();
    }
  }
  @api
  reportErrorsFunction;
  async initExpress(el) {
    const paymentReq = {
      amount: Number(this.amount),
      country: this.paymentMethodSet?.countryCode,
      currency: this.currency?.toLowerCase(),
      locale: locale
    };
    const theme = buildTheme(el);
    const expressTheme = Object.assign(theme, {
      expressButtons: {
        buttonLayout: 'horizontal',
        buttonHeight: this.getButtonHeight(),
        buttonShape: this.buttonShape,
        buttonColors: {
          applepay: this.applepayColor,
          googlepay: this.googlepayColor,
          paypal: this.paypalColor,
          venmo: this.venmoColor
        },
        buttonLabels: {
          applepay: this.applepayLabel,
          googlepay: this.googlepayLabel,
          paypal: this.paypalLabel,
          venmo: this.venmoLabel
        }
      }
    });
    const metadata = await loadMetadata(this.paymentMethodSet?.sdkVersion);
    const sdkLabels = {
      finalAmountTitle: this.labels.finalAmountTitle,
      productAmountTitle: this.labels.productAmountTitle,
      shippingAddressUnserviceable: this.labels.shippingAddressUnserviceable
    };
    const config = {
      labels: sdkLabels,
      theme: expressTheme,
      actions: {
        createIntentFunction: this.createPaymentIntent,
        updateIntentFunction: this.updatePaymentIntent,
        expressButtonClickFunction: this.expressButtonClickFunc,
        onShippingAddressChangeFunction: this.shippingAddressChangeFunc,
        onShippingOptionChangeFunction: this.shippingRateChangeFunc
      },
      options: {
        shippingAddressRequired: this.shippingAddressRequired,
        emailAddressRequired: this.emailAddressRequired,
        phoneNumberRequired: this.phoneNumberRequired,
        returnUrl: this.paymentRedirectReturnUrl || globalThis.location.href,
        useManualCapture: this.useManualCapture,
        maximumButtonCount: this.maximumButtonCount
      }
    };
    this.expressButtons = this.sfp?.express(metadata, this.paymentMethodSet, config, paymentReq, el, 0);
  }
  handlePaymentButtonClick(eventDetails) {
    this.expressButtonClickFunc(eventDetails.detail.selectedPaymentMethod);
  }
  handlePaymentButtonCancel(_eventDetails) {
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('expresspaymentcancelled', {
        bubbles: true,
        composed: true
      }));
    }
  }
  handlePaymentButtonBeforeApprove(eventDetails) {
    const expressBtnPayEvent = new CustomEvent('paymentbuttonbeforeapprove', {
      bubbles: true,
      composed: true,
      detail: {
        billingDetails: eventDetails.detail.billingDetails,
        shippingDetails: eventDetails.detail.shippingDetails,
        addValidation: eventDetails.detail.addValidation
      }
    });
    this.dispatchEvent(expressBtnPayEvent);
  }
  getButtonHeight() {
    if (this._isMobile || this.buttonSize === 'large') {
      return 50;
    }
    return 42;
  }
}