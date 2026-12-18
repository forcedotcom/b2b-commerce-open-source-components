import { api, LightningElement, wire } from 'lwc';
import { labels as defaultLabels } from './paymentSheetLabels';
import { isPreviewMode } from 'experience/clientApi';
import { getPaymentMethodSet, getSavedPaymentMethods, createPaymentIntent, createPaymentIntents, clearSavedPaymentMethods } from 'experience/paymentApi';
import { createSavedPaymentMethodComparator, filterUnsupportedPaymentMethods } from 'site/paymentUtility';
import { deepClone } from './utils';
export { labels } from './paymentSheetLabels';
const PAYMENT_METHOD_SET_RESPONSE_CODES = {
  NOT_FOUND: 'Not Found',
  UNAUTHORIZED: 'Unauthorized'
};
export const GATEWAY_LABEL_MAP = new Map([['Stripe', defaultLabels.Stripe], ['Adyen', defaultLabels.Adyen]]);
export default class PaymentSheet extends LightningElement {
  static renderMode = 'light';
  @api
  labels = defaultLabels;
  _isPaymentMethodSetLoaded = false;
  _isAmountLoaded = false;
  _isSavedPaymentMethodsLoaded = false;
  _useExistingPaymentIntent = false;
  paymentDataReady = false;
  updatePaymentData() {
    this.paymentDataReady = this._isPaymentMethodSetLoaded && this._isAmountLoaded && (isPreviewMode || !this.userAccountId || this._isSavedPaymentMethodsLoaded);
  }
  _amount;
  @api
  get amount() {
    return this._amount;
  }
  set amount(value) {
    if (value && this._amount !== value) {
      this._amount = value;
      this._isAmountLoaded = true;
      this.updatePaymentData();
    }
  }
  @api
  paymentMethodSetId;
  @api
  enableExpress;
  _unsupportedPaymentMethods = [];
  _rawPaymentMethodSetData;
  @api
  get unsupportedPaymentMethods() {
    return this._unsupportedPaymentMethods;
  }
  set unsupportedPaymentMethods(value) {
    const prev = this._unsupportedPaymentMethods;
    this._unsupportedPaymentMethods = value ?? [];
    if (this._isPaymentMethodSetLoaded && this._rawPaymentMethodSetData && (this._unsupportedPaymentMethods.length !== prev.length || this._unsupportedPaymentMethods.some(method => !prev.includes(method)))) {
      this.paymentMethodSet = filterUnsupportedPaymentMethods(this._unsupportedPaymentMethods, this._rawPaymentMethodSetData, this.enableExpress);
    }
  }
  paymentMethodSet;
  emptyStateTitle = '';
  emptyStateDescription = '';
  @wire(getPaymentMethodSet, {
    developerName: '$paymentMethodSetId'
  })
  updatePaymentMethodSet(result) {
    if (result.loaded) {
      if (result.error) {
        this.handlePaymentMethodSetError(result.error);
      } else {
        this._rawPaymentMethodSetData = result.data;
        this.paymentMethodSet = filterUnsupportedPaymentMethods(this._unsupportedPaymentMethods, this._rawPaymentMethodSetData, this.enableExpress);
      }
      this._isPaymentMethodSetLoaded = true;
      this.updatePaymentData();
    }
  }
  handlePaymentMethodSetError(error) {
    if (error.message === PAYMENT_METHOD_SET_RESPONSE_CODES.UNAUTHORIZED) {
      this.emptyStateTitle = this.labels.salesforcePaymentsNotLicensedTitle;
      this.emptyStateDescription = this.labels.salesforcePaymentsNotLicensedDescription;
    } else if (error.message === PAYMENT_METHOD_SET_RESPONSE_CODES.NOT_FOUND) {
      this.emptyStateTitle = this.labels.missingPaymentMethodSetKeyTitle;
      this.emptyStateDescription = this.labels.missingPaymentMethodSetKeyDescription;
    } else {
      this.emptyStateTitle = this.labels.defaultComponentErrorTitle;
      this.emptyStateDescription = this.labels.defaultComponentErrorDescription;
    }
  }
  @api
  userAccountId;
  get merchantAccountId() {
    return this.paymentMethodSet?.merchantAccountId;
  }
  get businessAchAllowedAndEnabled() {
    return (this.paymentMethodSet?.businessAchAllowed && this.enableBusinessAch) ?? false;
  }
  savedPaymentMethods = [];
  @wire(getSavedPaymentMethods, {
    pageSize: '15',
    sortOrder: 'IsDefaultDesc',
    merchantAccountId: '$merchantAccountId',
    effectiveAccountId: '$userAccountId'
  })
  wireSavedPaymentMethodsRecords({
    data,
    error,
    loaded
  }) {
    if (loaded) {
      if (!error && data) {
        this.transformSavedPaymentMethodData(data);
        this._isSavedPaymentMethodsLoaded = true;
        this.updatePaymentData();
      }
    }
  }
  transformSavedPaymentMethodData(data) {
    const savedPaymentMethods = (data.items || []).filter(item => item.status !== 'Expired');
    const defaultPaymentMethodType = savedPaymentMethods.find(item => item.isDefault)?.type;
    this.savedPaymentMethods = savedPaymentMethods.sort(createSavedPaymentMethodComparator(defaultPaymentMethodType)).map(item => {
      return {
        accountId: '',
        name: item.name,
        status: item.status,
        isDefault: item.isDefault,
        type: item.type,
        accountHolderName: item.accountHolderName,
        id: item.id,
        last4: item.last4,
        gatewayTokenId: item.gatewayToken,
        network: item.network,
        usageType: item.usageType,
        gatewayId: item.paymentGatewayId,
        gatewayCustomerId: item.gatewayCustomerReference,
        bankName: item.bankName,
        savedByMerchant: item?.savedByMerchant
      };
    });
  }
  @api
  useManualCapture;
  @api
  sepaDebitMandate;
  @api
  paymentRedirectReturnUrl;
  @api
  enforceSavedPaymentMethod;
  @api
  enableSavedPaymentMethods;
  @api
  enableBusinessAch;
  @api
  maximumInitialPaymentMethods = 3;
  @api
  preferLegacyForms;
  lowercaseCurrency;
  @api
  get currency() {
    return this.lowercaseCurrency;
  }
  set currency(value) {
    this.lowercaseCurrency = value?.toLowerCase();
  }
  selectedPaymentMethod;
  selectedPaymentMethodId;
  handlePaymentMethodChanged(event) {
    this._useExistingPaymentIntent = false;
  }
  handlePaymentMethodSelected(event) {
    event.stopPropagation();
    this._useExistingPaymentIntent = false;
    this.selectedPaymentMethod = event.detail.selectedPaymentMethod;
    this.selectedPaymentMethodId = event.detail.selectedPaymentMethodId;
    this.makePaymentMethodDefault = event.detail.makePaymentMethodDefault;
    this.savePaymentMethodForFutureUse = event.detail.savePaymentMethodForFutureUse;
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentmethodselected', {
        bubbles: true,
        detail: {
          selectedPaymentMethod: event.detail.selectedPaymentMethod,
          selectedPaymentMethodVendor: this.getGatewayFromPaymentMethod(event.detail.selectedPaymentMethod),
          requiresBillingDetails: event.detail.requiresBillingDetails,
          requiresEmail: event.detail.requiresEmail,
          requiresPhone: event.detail.requiresPhone,
          requiresPayButton: event.detail.requiresPayButton,
          savedPaymentMethodInfo: event.detail.savedPaymentMethodInfo
        }
      }));
    }
  }
  paymentIntentCreationFn = paymentData => {
    return this.createPaymentIntent(this.amount, this.lowercaseCurrency, this.sourceObjectId, this.paymentInitiationSource, this.entryMode, paymentData);
  };
  async createPaymentIntent(amount, currency, sourceObjectId, paymentInitiationSource, entryMode, paymentData) {
    if (this.selectedPaymentMethod) {
      const gatewayId = this.getGatewayIdFromPaymentMethod(this.selectedPaymentMethod);
      const paymentMethod = this.selectedPaymentMethod === 'applepay' || this.selectedPaymentMethod === 'googlepay' ? 'card' : this.selectedPaymentMethod;
      return this.sendPaymentIntentRequest(gatewayId, paymentMethod, amount, currency, sourceObjectId, paymentInitiationSource, entryMode, paymentData);
    }
    throw new Error('Payment Method not selected');
  }
  getGatewayIdFromPaymentMethod(selectedPaymentMethod) {
    const accountId = this.paymentMethodSet?.paymentMethods.find(paymentMethod => paymentMethod.paymentMethodType === selectedPaymentMethod)?.accountId;
    return this.paymentMethodSet?.paymentMethodSetAccounts?.find(account => account.accountId === accountId)?.gatewayId;
  }
  getGatewayFromPaymentMethod(selectedPaymentMethod) {
    const accountId = this.paymentMethodSet?.paymentMethods.find(paymentMethod => paymentMethod.paymentMethodType === selectedPaymentMethod)?.accountId;
    return this.paymentMethodSet?.paymentMethodSetAccounts?.find(account => account.accountId === accountId)?.vendor;
  }
  @api
  shippingDetails;
  @api
  billingDetails;
  @api
  accountRegistrationId;
  @api
  deferredIncurrence;
  @api
  sourceObjectId;
  @api
  paymentInitiationSource;
  @api
  entryMode;
  @api
  isBusinessAccountPayment = false;
  @api
  businessAccountId;
  paymentIntentRespMap;
  async sendPaymentIntentRequest(gatewayId, paymentMethod, amount, currency, sourceObjectId, paymentInitiationSource, entryMode, paymentData = {}) {
    const paymentIntentRequest = {
      amount,
      currencyIsoCode: currency,
      sourceObjectIds: sourceObjectId ? [sourceObjectId] : [],
      payerAccountId: this.accountRegistrationId,
      paymentGatewayId: gatewayId,
      paymentMethodType: paymentMethod,
      paymentData: paymentData,
      paymentInitiationSource: deepClone(paymentInitiationSource),
      entryMode: entryMode,
      useManualCapture: this.useManualCapture,
      businessAchEnabled: this.businessAchAllowedAndEnabled,
      isExpress: false,
      isShippingApplicable: this.shippingDetails ? true : false,
      isSavedPaymentMethodEnabled: this.enableSavedPaymentMethods || this.accountRegistrationId ? true : false,
      paymentMethodSetDeveloperName: this.paymentMethodSetId,
      deferredIncurrence: this.getDeferredIncurrenceForPaymentIntent(),
      ...this.getAdditionalDataForPaymentIntent(paymentMethod),
      ...this.addShippingAddressIfApplicable(),
      ...this.addBillingAddressIfApplicable()
    };
    if (entryMode === 'Place_Order_V2') {
      const paymentIntentsRequest = {
        totalAmount: amount,
        currencyIsoCode: currency,
        sourceObjectId: sourceObjectId,
        useExistingPaymentGroup: this._useExistingPaymentIntent,
        paymentIntents: [paymentIntentRequest]
      };
      const paymentIntentsResponse = await createPaymentIntents(paymentIntentsRequest);
      this.paymentIntentRespMap = paymentIntentsResponse.paymentIntents[0];
      this._useExistingPaymentIntent = true;
    } else {
      this.paymentIntentRespMap = await createPaymentIntent(paymentIntentRequest);
    }
    return this.paymentIntentRespMap?.gatewayResponse;
  }
  handlePaymentApproved(event) {
    event.stopPropagation();
    if (typeof window !== 'undefined') {
      this.dispatchEvent(new CustomEvent('paymentapproved', {
        bubbles: true,
        composed: true,
        detail: {
          responseCode: event.detail.responseCode,
          data: {
            paymentData: {
              id: event.detail.data.paymentData.id,
              paymentGatewayId: event.detail.data.paymentData.paymentGatewayId,
              uuid: this.paymentIntentRespMap?.guid,
              intent: event.detail.data.intent
            },
            paymentToken: event.detail.data.paymentToken,
            billingDetails: event.detail.billingDetails,
            paymentMethodsAvailable: this.paymentMethodsAvailable
          }
        }
      }));
    }
  }
  paymentMethodsAvailable;
  handlePaymentSheetLoaded(event) {
    this.paymentMethodsAvailable = event.detail.paymentMethodsAvailable;
  }
  getAdditionalDataForPaymentIntent(paymentMethod) {
    if (this.selectedPaymentMethodId) {
      return {
        paymentMethod: {
          id: this.selectedPaymentMethodId
        }
      };
    }
    const useBusinessAccountId = !!(this.isBusinessAccountPayment && this.businessAccountId);
    let referenceOwnerId = useBusinessAccountId ? this.businessAccountId : this.accountRegistrationId;
    const isDefault = useBusinessAccountId ? this.makePaymentMethodDefault : true;
    if (referenceOwnerId && paymentMethod && this.getSavablePaymentMethods().has(paymentMethod)) {
      return {
        paymentMethod: {
          usageType: 'OffSession',
          referenceOwnerId: referenceOwnerId,
          isDefault: isDefault
        }
      };
    }
    referenceOwnerId = useBusinessAccountId ? this.businessAccountId : this.userAccountId;
    if (this.enforceSavedPaymentMethod || this.enableSavedPaymentMethods && this.savePaymentMethodForFutureUse) {
      return {
        paymentMethod: {
          usageType: 'OffSession',
          referenceOwnerId: referenceOwnerId,
          isDefault: this.makePaymentMethodDefault
        }
      };
    }
    return {};
  }
  addShippingAddressIfApplicable() {
    if (this.shippingDetails) {
      return {
        shippingAddress: {
          street: this.shippingDetails?.address.line1,
          city: this.shippingDetails?.address.city,
          state: this.shippingDetails?.address.state,
          country: this.shippingDetails?.address.country,
          postalCode: this.shippingDetails?.address.postalCode,
          companyName: this.shippingDetails?.name
        }
      };
    }
    return undefined;
  }
  addBillingAddressIfApplicable() {
    if (this.billingDetails) {
      return {
        payerBillingAddress: {
          street: this.billingDetails?.address.line1,
          city: this.billingDetails?.address.city,
          state: this.billingDetails?.address.state,
          country: this.billingDetails?.address.country,
          postalCode: this.billingDetails?.address.postalCode,
          companyName: this.billingDetails?.name
        }
      };
    }
    return undefined;
  }
  getDeferredIncurrenceForPaymentIntent() {
    if (this.deferredIncurrence != null) {
      return this.deferredIncurrence;
    }
    return undefined;
  }
  paymentsMetadata;
  savePaymentMethodForFutureUse = false;
  makePaymentMethodDefault = false;
  handleMetadataLoaded(eventDetails) {
    this.paymentsMetadata = eventDetails.detail.metadata;
  }
  getSavablePaymentMethods() {
    const savableMethods = new Set();
    if (this.paymentsMetadata?.paymentInstrumentTypes) {
      const paymentInstrumentTypes = this.paymentsMetadata.paymentInstrumentTypes;
      for (const type in paymentInstrumentTypes) {
        if (paymentInstrumentTypes[type].canSavePayment === true) {
          savableMethods.add(paymentInstrumentTypes[type].apiValue);
        }
      }
    }
    return savableMethods;
  }
  @api
  checkValidity() {
    return true;
  }
  @api
  reportValidity() {
    return this.checkValidity();
  }
  @api
  async checkoutSave() {
    if (this._amount && this.lowercaseCurrency && this.sourceObjectId) {
      return this.completePayment(this.billingDetails, this._amount, this.lowercaseCurrency, this.sourceObjectId, this.shippingDetails, this.paymentInitiationSource, this.entryMode);
    }
    throw new Error('amount, currency, and sourceObjectId are required fields to complete payment');
  }
  @api
  async completePayment(billingDetails, amount, currency, sourceObjectId, shippingDetails, paymentInitiationSource, entryMode) {
    const paymentIntentCreationFn = paymentData => {
      return this.createPaymentIntent(amount, currency?.toLowerCase(), sourceObjectId, paymentInitiationSource, entryMode, paymentData);
    };
    const paymentSheetForm = this.refs?.paymentSheetForm;
    const response = await paymentSheetForm.completePayment(paymentIntentCreationFn, billingDetails, shippingDetails);
    clearSavedPaymentMethods();
    return response;
  }
}