import { LightningElement, api } from 'lwc';
export default class PaymentEmptystate extends LightningElement {
  static renderMode = 'light';
  @api
  emptyStateTitle;
  @api
  emptyStateDescription;
}