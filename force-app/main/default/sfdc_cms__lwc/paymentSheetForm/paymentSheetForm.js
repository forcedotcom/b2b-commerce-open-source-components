import { api, LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import locale from '@salesforce/i18n/locale';
import { buildTheme, getSdkUrl, loadMetadata } from 'site/paymentUtility';
import { generateManifest } from 'experience/paymentManifestUtility';
export default class PaymentSheetForm extends LightningElement {
  static renderMode = 'light';
  _amount;
  @api
  get amount() {
    return this._amount;
  }
  set amount(value) {
    this._amount = value;
    if (value) {
      try {
        Promise.resolve(this.paymentSheet?.updateAmount(Number(value))).catch(e => this.reportError('UPDATE_AMOUNT_ERROR', e));
      } catch (e) {
        this.reportError('UPDATE_AMOUNT_ERROR', e);
      }
    }
  }
  _paymentMethodSet;
  @api
  get paymentMethodSet() {
    return this._paymentMethodSet;
  }
  set paymentMethodSet(value) {
    const methodsChanged = this.sfpInitialized && value?.paymentMethods?.length !== this._paymentMethodSet?.paymentMethods?.length;
    this._paymentMethodSet = value;
    if (this.hasRendered && !this.sfpInitialized) {
      this.sfpInitialized = true;
      this.initializeSfp();
    } else if (methodsChanged) {
      this.initializeSfp();
    }
  }
  @api
  currency;
  @api
  savedPaymentMethods;
  @api
  paymentRedirectReturnUrl;
  @api
  useManualCapture;
  @api
  sepaDebitMandate;
  @api
  maximumInitialPaymentMethods = 3;
  @api
  enforceSavedPaymentMethod;
  @api
  enableSavedPaymentMethods;
  @api
  enableBusinessAch;
  @api
  preferLegacyForms;
  @api
  labels;
  @api
  emptyStateTitle = '';
  @api
  emptyStateDescription = '';
  @api
  createIntentFunction;
  @api
  reportErrorsFunction;
  hasRendered = false;
  loadGeneration = 0;
  sfpInitialized = false;
  sfp;
  paymentSheet;
  showEmptyState = true;
  selectedPaymentMethod;
  selectedPaymentMethodId;
  savePaymentMethodForFutureUse = false;
  makePaymentMethodDefault = false;
  _handlePaymentMethodsRenderedEvent = evt => this.handlePaymentMethodsRenderedEvent(evt);
  _handlePaymentSheetLoadEvent = evt => this.handlePaymentSheetLoadEvent(evt);
  _handlePaymentMethodSelected = evt => this.handlePaymentMethodSelected(evt);
  _handlePaymentMethodDetailsChanged = evt => this.handlePaymentMethodDetailsChanged(evt);
  _handlePaymentCancelled = evt => this.handlePaymentCancelled(evt);
  _handlePaymentApproved = evt => this.handlePaymentApproved(evt);
  _handlePaymentButtonClick = evt => this.handlePaymentButtonClick(evt);
  _handlePaymentError = evt => this.handlePaymentError(evt);
  connectedCallback() {
    this.addEventListener('load', this._handlePaymentSheetLoadEvent);
    this.addEventListener('paymentMethodSelected', this._handlePaymentMethodSelected);
    this.addEventListener('paymentmethoddetailschanged', this._handlePaymentMethodDetailsChanged);
    this.addEventListener('sfppaymentcancelled', this._handlePaymentCancelled);
    this.addEventListener('sfppaymentbuttonapprove', this._handlePaymentApproved);
    this.addEventListener('sfppaymentbuttonclick', this._handlePaymentButtonClick);
    this.addEventListener('sfppaymenterror', this._handlePaymentError);
    this.addEventListener('sfppaymentmethodsrendered', this._handlePaymentMethodsRenderedEvent);
  }
  disconnectedCallback() {
    this.removeEventListener('sfppaymentmethodsrendered', this._handlePaymentMethodsRenderedEvent);
    this.removeEventListener('paymentMethodSelected', this._handlePaymentMethodSelected);
    this.removeEventListener('load', this._handlePaymentSheetLoadEvent);
    this.removeEventListener('sfppaymentcancelled', this._handlePaymentCancelled);
    this.removeEventListener('sfppaymentbuttonapprove', this._handlePaymentApproved);
    this.removeEventListener('sfppaymentbuttonclick', this._handlePaymentButtonClick);
    this.removeEventListener('sfppaymenterror', this._handlePaymentError);
  }
  renderedCallback() {
    this.hasRendered = true;
    if (this._paymentMethodSet) {
      if (this.sfpInitialized) {
        return;
      }
      this.sfpInitialized = true;
      this.initializeSfp();
    }
  }
  initializeSfp() {
    this.loadSfp().catch(e => this.reportError('SCRIPT_LOAD_ERROR', e));
  }
  reportError(code, e) {
    try {
      this.reportErrorsFunction?.({
        code,
        type: code,
        message: e instanceof Error ? e.message : String(e)
      });
    } catch {
      // A failing reporter must not cause an unhandled rejection.
    }
  }
  unmountSheet() {
    this.paymentSheet?.destroy();
    const el = this.refs?.sfPaymentsCheckout;
    while (el?.firstChild) {
      el.removeChild(el.firstChild);
    }
    this.paymentSheet = undefined;
  }
  async loadSfp() {
    const paymentMethodSet = this.paymentMethodSet;
    if (typeof window === 'undefined' || !paymentMethodSet) {
      return;
    }
    const generation = ++this.loadGeneration;
    try {
      if (!globalThis.SFPayments) {
        await loadScript(this, getSdkUrl(paymentMethodSet.sdkVersion));
      }
      const SFPaymentsCtor = globalThis.SFPayments;
      if (typeof SFPaymentsCtor !== 'function') {
        throw new Error('Salesforce Payments SDK is unavailable');
      }
      const sfp = new SFPaymentsCtor({
        report: this.reportErrorsFunction
      });
      const el = this.refs?.sfPaymentsCheckout;
      const labels = {
        ...this.labels
      };
      if (this.sepaDebitMandate) {
        labels.sepaDebitAuthorizationMandate = this.sepaDebitMandate;
      } else if (labels.sepaDebitAuthorizationMandate && labels.sepaDebitAuthorizationMandate.includes('{0}')) {
        const vendor = paymentMethodSet.paymentMethodSetAccounts.find(account => !(account.vendor === 'Paypal'))?.vendor;
        if (vendor) {
          labels.sepaDebitAuthorizationMandate = labels.sepaDebitAuthorizationMandate.replace('{0}', labels[vendor]);
        }
      }
      const config = {
        labels: labels,
        theme: buildTheme(el),
        actions: {
          createIntentFunction: this.createIntentFunction
        },
        options: {
          returnUrl: this.paymentRedirectReturnUrl,
          useManualCapture: this.useManualCapture,
          showSaveForFutureUsageCheckbox: this.enableSavedPaymentMethods,
          savedPaymentMethods: this.savedPaymentMethods,
          enforceSavedPaymentMethod: this.enforceSavedPaymentMethod,
          showSaveAsDefaultCheckbox: this.enableSavedPaymentMethods || this.enforceSavedPaymentMethod,
          maximumInitialPaymentMethods: this.maximumInitialPaymentMethods,
          preferLegacyForms: this.preferLegacyForms,
          custom: {
            usBankAccount: {
              businessEnabled: this.enableBusinessAch
            }
          }
        }
      };
      const paymentRequestInfo = {
        amount: Number(this._amount),
        currency: this.currency,
        country: paymentMethodSet.countryCode,
        locale: locale
      };
      const metadata = await loadMetadata(paymentMethodSet.sdkVersion);
      if (generation !== this.loadGeneration) {
        return;
      }
      this.dispatchEvent(new CustomEvent('metadataloaded', {
        bubbles: true,
        detail: {
          metadata: metadata
        }
      }));
      this.unmountSheet();
      this.sfp = sfp;
      this.paymentSheet = sfp.checkout(metadata, paymentMethodSet, config, paymentRequestInfo, el);
      this.showEmptyState = false;
    } catch (e) {
      if (generation === this.loadGeneration) {
        this.unmountSheet();
        this.showEmptyState = true;
      }
      throw e;
    }
  }
  @api
  async completePayment(paymentIntentCreationFn, billingDetails, shippingDetails) {
    const resp = await this.paymentSheet?.confirm(paymentIntentCreationFn, billingDetails, shippingDetails);
    if (resp) {
      Object.assign(resp.data, {
        paymentMethodsAvailable: this.paymentSheet?.paymentMethods?.map(pm => pm.paymentMethodType)
      });
      return resp;
    }
    const message = 'Payment Confirmation returned undefined';
    return Promise.reject(Object.assign(new Error(message), {
      responseCode: 1,
      data: {
        error: message
      }
    }));
  }
  paymentMethodsRendered;
  handlePaymentMethodsRenderedEvent(eventDetails) {
    this.paymentMethodsRendered = eventDetails.detail?.rendered;
  }
  handlePaymentSheetLoadEvent(eventDetails) {
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentsheetloaded', {
        bubbles: true,
        detail: {
          paymentMethodsAvailable: this.paymentMethodsRendered ?? this.paymentSheet?.components?.map(component => component.TYPE),
          paymentMethodSelected: eventDetails.detail.selectedPaymentMethod
        }
      }));
    }
    generateManifest(this.paymentManifestCallback.bind(this));
    this.handlePaymentMethodSelected(eventDetails);
  }
  paymentManifestCallback(manifestData) {
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentmanifestready', {
        bubbles: true,
        composed: true,
        detail: {
          data: manifestData
        }
      }));
    }
  }
  handlePaymentMethodSelected(eventDetails) {
    this.dispatchEvent(new CustomEvent('paymentmethodselected', eventDetails));
  }
  handlePaymentMethodDetailsChanged(eventDetails) {
    this.dispatchEvent(new CustomEvent('paymentmethodchanged', eventDetails));
  }
  handlePaymentButtonClick(eventDetails) {
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentinitiated', {
        bubbles: true,
        composed: true,
        detail: {
          fundingSource: eventDetails.detail.fundingSource,
          addValidation: eventDetails.detail.addValidation
        }
      }));
    }
  }
  handlePaymentCancelled(eventDetails) {
    this.dispatchEvent(new CustomEvent('paymentcancel', eventDetails));
  }
  handlePaymentApproved(eventDetails) {
    this.dispatchEvent(new CustomEvent('paymentapproved', eventDetails));
  }
  handlePaymentError(eventDetails) {
    this.dispatchEvent(new CustomEvent('paymenterrored', eventDetails));
  }
}