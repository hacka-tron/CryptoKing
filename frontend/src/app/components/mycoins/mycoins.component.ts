import { Component, OnInit, TemplateRef, OnDestroy } from "@angular/core";
import { BsModalService } from "ngx-bootstrap/modal";
import { BsModalRef } from "ngx-bootstrap/modal/bs-modal-ref.service";

import { CurrencyService } from "../../services/currency.service";
import { ErrorService } from "../../services/error.service";

import { Currency } from "../models/Currencies";
import { Wallet } from "../models/Wallet";
import { NgForm } from "@angular/forms";
import { Subscription } from "rxjs";

@Component({
  selector: "app-mycoins",
  templateUrl: "./mycoins.component.html",
  styleUrls: ["./mycoins.component.css"]
})
export class MycoinsComponent implements OnInit, OnDestroy {
  MINIMUM_DISPLAY_VALUE: number = 1;
  isLoading: boolean = true;
  curInput: number = 0;
  activeWalletId: string;
  curWallet: Wallet;
  wallets: Wallet[] = [];
  currencies: Currency[];
  sellingCoin: BsModalRef;
  creatingWallet: BsModalRef;
  walletName: BsModalRef;

  private walletListenerSubs: Subscription;
  private currencyListenerSubs: Subscription;
  private activeWalletIdSubs: Subscription;
  private errorSubs: Subscription;

  constructor(
    private currencyService: CurrencyService,
    private modalService: BsModalService,
    private errorService: ErrorService
  ) { }

  ngOnInit() {
    //Show the wallet again when a request is refused
    this.errorSubs = this.errorService.postErrorMessages().subscribe(() => {
      this.isLoading = false;
    });
    this.currencyService.getCurrencies();
    this.currencyService.getWallets();

    this.activeWalletIdSubs = this.currencyService
      .getUpdatedActiveWalletIdListner()
      .subscribe(activeWalletId => {
        this.activeWalletId = activeWalletId;
        this.curWallet = this.currencyService.findActiveWalletById(
          this.activeWalletId
        );
        this.isLoading = false;
      });
    this.walletListenerSubs = this.currencyService
      .getUpdatedWalletsListner()
      .subscribe(wallets => {
        this.currencyService.getActiveWalletId();
        this.isLoading = false;
        this.wallets = wallets;
      });
    this.currencyListenerSubs = this.currencyService
      .getUpdatedCurrenciesListner()
      .subscribe(currencies => {
        this.isLoading = false;
        this.currencies = currencies;
      });
  }

  getCoinName(id: number) {
    return this.currencyService.findItemById(id, this.currencies)?.name ?? "Unlisted coin";
  }
  getCoinSymbol(id: number) {
    return this.currencyService.findItemById(id, this.currencies)?.symbol;
  }
  getCoinValue(id: number, ammount: number) {
    return (
      ammount * (this.currencyService.findItemById(id, this.currencies)?.USD.price ?? 0)
    );
  }

  findTotalValue(walletId: string) {
    return this.currencyService.findTotalValue(walletId);
  }

  onSellCoin(form: NgForm, coinId, walletId) {
    if (confirm("Are You Sure?")) {
      this.isLoading = true;
      this.currencyService.sellCoin(form.value.ammount, coinId, walletId);
      this.sellingCoin.hide();
    }
  }
  onChangeName(form: NgForm, walletId: string) {
    this.isLoading = true;
    this.currencyService.changeWalletName(form.value.name, this.curWallet.id);
    this.walletName.hide();
  }
  onCreateWallet(form: NgForm) {
    this.isLoading = true;
    this.currencyService.createWallet(form.value.name, 1000);
    this.creatingWallet.hide();
  }
  onChangeWallet(newCurWallet: Wallet) {
    this.isLoading = true;
    this.currencyService.changeActiveWallet(newCurWallet.id);
  }
  onDeleteWallet() {
    if (confirm("Are You Sure?")) {
      this.isLoading = true;
      this.currencyService.deleteWallet(this.curWallet.id);
    }
  }
  openSellingCoin(template: TemplateRef<any>) {
    this.sellingCoin = this.modalService.show(template);
  }
  openCreateWallet(template: TemplateRef<any>) {
    this.creatingWallet = this.modalService.show(template);
  }
  openNameWallet(template: TemplateRef<any>) {
    this.walletName = this.modalService.show(template);
  }

  ngOnDestroy() {
    this.walletListenerSubs.unsubscribe();
    this.currencyListenerSubs.unsubscribe();
    this.activeWalletIdSubs.unsubscribe();
    this.errorSubs.unsubscribe();
  }
}
