import { Component } from '@angular/core';

import { AccountService } from './_services';
import { Account, Role } from './_models';

@Component({ selector: 'app-root', templateUrl: 'app.component.html' })
export class AppComponent {
    Role = Role;
    account?: Account | null;

   
  //add this so that when you logged out it automatically dissappear
  showComplaintBox = false;

    constructor(private accountService: AccountService) {
        this.accountService.account.subscribe(x => this.account = x);
    }

  openComplaintBox() {
  this.showComplaintBox = false;
}

closeComplaintBox() {
  this.showComplaintBox = false;
}

    logout() {
      this.showComplaintBox = false; // hide the complaint box
        this.accountService.logout();
    }
}